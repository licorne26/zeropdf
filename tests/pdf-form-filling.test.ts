import assert from 'node:assert/strict';
import test from 'node:test';
import { PDFDocument, PDFName } from 'pdf-lib';
import { getFormFields } from '../src/lib/pdf-form-filling.ts';

test('fields are found on their page even when the widget does not name it', async () => {
  const document = await PDFDocument.create();
  document.addPage();
  document.getForm().createTextField('city').addToPage(document.addPage(), { x: 20, y: 20 });
  for (const field of document.getForm().getFields()) {
    for (const widget of field.acroField.getWidgets()) widget.dict.delete(PDFName.of('P'));
  }
  const file = new File([new Uint8Array(await document.save())], 'form.pdf');
  const [field] = await getFormFields(file);
  assert.deepEqual(field.widgets.map((widget) => widget.pageIndex), [1]);
});
