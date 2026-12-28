/**
 * PDF Form Filling Utilities
 *
 * Provides functions for reading and filling interactive PDF form fields (AcroForms).
 * Uses @libpdf/core — a pure TypeScript PDF library with no WASM dependency.
 *
 * @module pdf-form-filling
 */

import { PDF } from '@libpdf/core';

/**
 * Represents a form field extracted from a PDF for UI rendering.
 */
export interface FormFieldInfo {
    name: string;
    type: 'text' | 'checkbox' | 'radio' | 'dropdown' | 'listbox' | 'signature' | 'button';
    isReadOnly: boolean;
    isRequired: boolean;
    isMultiline?: boolean;
    options?: string[];
    /** The PDF's default value for this field (not the current/live value). */
    defaultValue?: string | boolean | string[];
    /** Widget positions mapped to page indices */
    widgets: FieldWidgetInfo[];
}

/** Position and page info for a single field widget annotation. */
export interface FieldWidgetInfo {
    pageIndex: number;
    /** [x1, y1, x2, y2] in PDF points (bottom-left origin) */
    rect: [number, number, number, number];
    /** Page width in PDF points */
    pageWidth: number;
    /** Page height in PDF points */
    pageHeight: number;
}

/** Result of filling a PDF form. */
export interface FillFormResult {
    filled: string[];
    skipped: string[];
}

/**
 * Reads all form fields from a PDF file, including widget positions.
 *
 * @param file - The PDF file to inspect
 * @returns Array of form field info objects with widget positions
 * @throws {Error} If the PDF is encrypted or cannot be parsed
 */
export async function getFormFields(file: File): Promise<FormFieldInfo[]> {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    let pdf;
    try {
        pdf = await PDF.load(bytes);
    } catch (err) {
        if (err instanceof Error && /encrypt|password/i.test(err.message)) {
            throw new Error('This PDF is encrypted and cannot be processed. Please remove the password first.');
        }
        throw new Error('Failed to read PDF. The file may be corrupted or in an unsupported format.');
    }

    const form = pdf.getForm();
    if (!form || form.isEmpty) {
        return [];
    }

    // Build page ref → { index, width, height } map
    const pages = pdf.getPages();
    const pageInfoMap = new Map<string, { index: number; width: number; height: number }>();
    for (const page of pages) {
        const key = `${page.ref.objectNumber}-${page.ref.generation}`;
        pageInfoMap.set(key, {
            index: page.index,
            width: page.width,
            height: page.height,
        });
    }

    // Widgets may leave out their page reference (/P is optional), so the annotation
    // list of each page is the reliable way to find out where a widget belongs.
    const widgetPages = new Map<string, string>();
    for (const page of pages) {
        const annotations = page.dict.getArray('Annots', (ref) => pdf.getObject(ref));
        for (const annotation of annotations ?? []) {
            if (annotation.type !== 'ref') continue;
            widgetPages.set(
                `${annotation.objectNumber}-${annotation.generation}`,
                `${page.ref.objectNumber}-${page.ref.generation}`,
            );
        }
    }

    const fields = form.getFields();
    const result: FormFieldInfo[] = [];

    for (const field of fields) {
        const rawType = field.type;
        if (rawType === 'non-terminal' || rawType === 'unknown') continue;

        const type = rawType as FormFieldInfo['type'];
        const isReadOnly = field.isReadOnly();

        // Get widget positions, mapped to page indices
        const widgets: FieldWidgetInfo[] = [];
        try {
            for (const widget of field.getWidgets()) {
                const { ref, pageRef } = widget;
                const pageKey = (ref && widgetPages.get(`${ref.objectNumber}-${ref.generation}`))
                    ?? (pageRef && `${pageRef.objectNumber}-${pageRef.generation}`);
                const pageInfo = pageKey ? pageInfoMap.get(pageKey) : undefined;
                if (!pageInfo) continue;

                const rect = widget.rect; // [x1, y1, x2, y2]
                widgets.push({
                    pageIndex: pageInfo.index,
                    rect: [rect[0], rect[1], rect[2], rect[3]],
                    pageWidth: pageInfo.width,
                    pageHeight: pageInfo.height,
                });
            }
        } catch {
            // Widget enumeration failed — field will have no visual overlay
        }

        const info: FormFieldInfo = {
            name: field.name,
            type,
            isReadOnly,
            isRequired: field.isRequired(),
            widgets,
        };

        // Enrich with type-specific metadata
        try {
            switch (type) {
                case 'text': {
                    const textField = form.getTextField(field.name);
                    if (textField) {
                        info.isMultiline = textField.isMultiline;
                        if (!isReadOnly) {
                            const dv = textField.getDefaultValue();
                            info.defaultValue = dv || undefined;
                        }
                    }
                    break;
                }
                case 'checkbox': {
                    const cb = form.getCheckbox(field.name);
                    if (cb && !isReadOnly) {
                        // Checkboxes don't expose getDefaultValue; use isChecked as initial state
                        info.defaultValue = cb.isChecked();
                    }
                    break;
                }
                case 'radio': {
                    const radio = form.getRadioGroup(field.name);
                    if (radio) {
                        info.options = radio.getOptions();
                        if (!isReadOnly) {
                            const val = radio.getValue();
                            info.defaultValue = val ?? undefined;
                        }
                    }
                    break;
                }
                case 'dropdown': {
                    const dropdown = form.getDropdown(field.name);
                    if (dropdown) {
                        info.options = dropdown.getOptions().map(o => o.value);
                        if (!isReadOnly) {
                            const dv = dropdown.getDefaultValue();
                            info.defaultValue = dv || undefined;
                        }
                    }
                    break;
                }
                case 'listbox': {
                    const listbox = form.getListBox(field.name);
                    if (listbox) {
                        info.options = listbox.getOptions().map(o => o.value);
                        if (!isReadOnly) {
                            const dv = listbox.getValue();
                            info.defaultValue = dv.length > 0 ? dv : undefined;
                        }
                    }
                    break;
                }
            }
        } catch {
            // Metadata enrichment failed — use basic info
        }

        result.push(info);
    }

    return result;
}

/**
 * Fills form fields in a PDF and returns the result as a downloadable Blob.
 * Read-only fields are automatically skipped to avoid errors.
 *
 * @param file - The source PDF file
 * @param fieldValues - Map of field names to their values
 * @param options - Optional settings
 * @param options.flatten - If true, flattens form fields into static page content
 * @returns Promise resolving to the filled PDF blob and result metadata
 */
export async function fillPdfForm(
    file: File,
    fieldValues: Record<string, string | boolean | string[]>,
    readOnlyFields: string[],
    options?: { flatten?: boolean }
): Promise<{ blob: Blob; result: FillFormResult }> {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    let pdf;
    try {
        pdf = await PDF.load(bytes);
    } catch (err) {
        if (err instanceof Error && /encrypt|password/i.test(err.message)) {
            throw new Error('This PDF is encrypted and cannot be processed. Please remove the password first.');
        }
        throw new Error('Failed to read PDF. The file may be corrupted or in an unsupported format.');
    }

    const form = pdf.getForm();
    if (!form || form.isEmpty) {
        throw new Error('This PDF does not contain any form fields.');
    }

    // Filter out read-only fields before filling — LibPDF throws on read-only fields
    const readOnlySet = new Set(readOnlyFields);
    const writableValues: Record<string, string | boolean | string[]> = {};
    for (const [key, val] of Object.entries(fieldValues)) {
        if (!readOnlySet.has(key)) {
            writableValues[key] = val;
        }
    }

    const fillResult = form.fill(writableValues);

    if (options?.flatten) {
        form.flatten();
    }

    const outputBytes = await pdf.save();
    const blob = new Blob([new Uint8Array(outputBytes)], { type: 'application/pdf' });

    return { blob, result: fillResult };
}
