import { useCallback, useEffect, useRef, useState } from 'react';

interface UsePageFileDropOptions {
    enabled?: boolean;
    onFilesDrop: (files: FileList) => void;
}

function containsFiles(event: globalThis.DragEvent) {
    return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}

export function usePageFileDrop({ enabled = true, onFilesDrop }: UsePageFileDropOptions) {
    const [isDraggingOverPage, setIsDraggingOverPage] = useState(false);
    const dragDepth = useRef(0);
    const onFilesDropRef = useRef(onFilesDrop);

    useEffect(() => {
        onFilesDropRef.current = onFilesDrop;
    }, [onFilesDrop]);

    const resetDragState = useCallback(() => {
        dragDepth.current = 0;
        setIsDraggingOverPage(false);
    }, []);

    useEffect(() => {
        if (!enabled) return;

        const handleDragEnter = (event: globalThis.DragEvent) => {
            if (!containsFiles(event)) return;
            event.preventDefault();
            dragDepth.current += 1;
            setIsDraggingOverPage(true);
        };

        const handleDragOver = (event: globalThis.DragEvent) => {
            if (!containsFiles(event)) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
        };

        const handleDragLeave = (event: globalThis.DragEvent) => {
            if (!containsFiles(event)) return;
            dragDepth.current = Math.max(0, dragDepth.current - 1);
            if (dragDepth.current === 0) setIsDraggingOverPage(false);
        };

        const handleDrop = (event: globalThis.DragEvent) => {
            if (!containsFiles(event)) return;
            // A dedicated dropzone already handled this drop. Page-level handling is
            // only for files released elsewhere on the page.
            if (event.defaultPrevented) {
                resetDragState();
                return;
            }
            event.preventDefault();
            resetDragState();
            if (event.dataTransfer?.files.length) {
                onFilesDropRef.current(event.dataTransfer.files);
            }
        };

        window.addEventListener('dragenter', handleDragEnter);
        window.addEventListener('dragover', handleDragOver);
        window.addEventListener('dragleave', handleDragLeave);
        window.addEventListener('drop', handleDrop);
        window.addEventListener('blur', resetDragState);

        return () => {
            window.removeEventListener('dragenter', handleDragEnter);
            window.removeEventListener('dragover', handleDragOver);
            window.removeEventListener('dragleave', handleDragLeave);
            window.removeEventListener('drop', handleDrop);
            window.removeEventListener('blur', resetDragState);
        };
    }, [enabled, resetDragState]);

    return isDraggingOverPage;
}
