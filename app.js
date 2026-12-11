// ═══════════════════════════════════════════════════════════
// CombiFile - File Combining Application
// ═══════════════════════════════════════════════════════════

const fileInput     = document.getElementById("file-input");
const folderInput   = document.getElementById("folder-input");
const fileListEl    = document.getElementById("file-list");
const emptyMsg      = document.getElementById("empty-msg");
const filenameIn    = document.getElementById("filename-input");
const separatorIn   = document.getElementById("separator-input");
const statusEl      = document.getElementById("status");
const statusInfoEl  = document.getElementById("status-info");
const headerCountEl = document.getElementById("header-count");

const btnAdd        = document.getElementById("btn-add");
const btnAddFolder  = document.getElementById("btn-add-folder");
const btnClear      = document.getElementById("btn-clear");
const btnMerge      = document.getElementById("btn-merge");
const btnCopy       = document.getElementById("btn-copy");
const btnCopyList   = document.getElementById("btn-copy-list");
const cbRemoveEmpty = document.getElementById("cb-remove-empty");

const btnCheckAll   = document.getElementById("btn-check-all");
const btnUncheckAll = document.getElementById("btn-uncheck-all");
const btnInvert     = document.getElementById("btn-invert");

const sortSelect    = document.getElementById("sort-select");
const filterName    = document.getElementById("filter-name");
const btnFilterName = document.getElementById("btn-filter-name");
const filterExt     = document.getElementById("filter-ext");
const btnFilterExt  = document.getElementById("btn-filter-ext");

let entries    = [];
let nextId     = 0;
let resetTimer = null;

// ═══════════════════════════════════════════════════════════
// LOAD SETTINGS FROM LOCALSTORAGE
// ═══════════════════════════════════════════════════════════
if (localStorage.getItem("combiSort")) sortSelect.value = localStorage.getItem("combiSort");
if (localStorage.getItem("combiSeparator") !== null) separatorIn.value = localStorage.getItem("combiSeparator");
if (localStorage.getItem("combiFilename") !== null) filenameIn.value = localStorage.getItem("combiFilename");
if (localStorage.getItem("combiRemoveEmpty") === "true") cbRemoveEmpty.checked = true;

sortSelect.addEventListener("change", () => {
    localStorage.setItem("combiSort", sortSelect.value);
    renderList();
});
separatorIn.addEventListener("input", () => localStorage.setItem("combiSeparator", separatorIn.value));
filenameIn.addEventListener("input", () => localStorage.setItem("combiFilename", filenameIn.value));
cbRemoveEmpty.addEventListener("change", () => localStorage.setItem("combiRemoveEmpty", cbRemoveEmpty.checked));

// ═══════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════

function getExtension(name) {
    const dot = name.lastIndexOf(".");
    return dot > 0 ? name.slice(dot).toLowerCase() : "";
}

function setStatus(text, type) {
    statusEl.textContent = text;
    statusEl.className = "status-text" + (type ? " " + type : "");
    if (resetTimer) clearTimeout(resetTimer);
    if (type === "success") {
        resetTimer = setTimeout(() => {
            statusEl.textContent = "Ready";
            statusEl.className = "status-text";
        }, 3000);
    }
}

function updateCounts() {
    const checked = entries.filter(e => e.checked).length;
    const total   = entries.length;
    headerCountEl.textContent = total > 0 ? `${checked} / ${total} selected` : "";
    statusInfoEl.textContent = total > 0 ? `${total} file(s) total` : "";
}

function getSortedEntries() {
    const sorted = [...entries];
    const mode = sortSelect.value;
    if (mode === "name-asc") {
        sorted.sort((a, b) => a.file.name.localeCompare(b.file.name));
    } else if (mode === "name-desc") {
        sorted.sort((a, b) => b.file.name.localeCompare(a.file.name));
    } else if (mode === "ext") {
        sorted.sort((a, b) => {
            const ea = getExtension(a.file.name);
            const eb = getExtension(b.file.name);
            if (ea !== eb) return ea.localeCompare(eb);
            return a.file.name.localeCompare(b.file.name);
        });
    }
    return sorted;
}

function isBinaryFile(file) {
    if (file.type.startsWith("image/") || 
        file.type.startsWith("video/") || 
        file.type.startsWith("audio/")) {
        return true;
    }
    const binaryExts = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".bmp", ".pdf", ".zip", ".tar", ".gz", ".rar", ".7z", ".exe", ".dll", ".so", ".dylib", ".mp4", ".mp3", ".wav"];
    const ext = getExtension(file.name);
    return binaryExts.includes(ext);
}

function moveEntry(id, direction) {
    if (sortSelect.value !== "none") {
        entries = getSortedEntries();
        sortSelect.value = "none";
    }
    const idx = entries.findIndex(e => e.id === id);
    if (direction === -1 && idx > 0) {
        [entries[idx], entries[idx-1]] = [entries[idx-1], entries[idx]];
    } else if (direction === 1 && idx < entries.length - 1) {
        [entries[idx], entries[idx+1]] = [entries[idx+1], entries[idx]];
    }
    renderList();
}

// ═══════════════════════════════════════════════════════════
// RENDER FILE LIST (Smart Differential Update)
// ═══════════════════════════════════════════════════════════

function renderList() {
    const existingItems = Array.from(fileListEl.querySelectorAll(".file-item"));

    if (entries.length === 0) {
        // Only remove items if we need to
        existingItems.forEach(el => el.remove());
        emptyMsg.style.display = "flex";
        updateCounts();
        return;
    }

    emptyMsg.style.display = "none";
    const sorted = getSortedEntries();
    
    // Create a map of existing items by data-id
    const existingMap = new Map();
    existingItems.forEach(item => {
        const id = item.dataset.entryId;
        if (id) existingMap.set(id, item);
    });

    // Track which items we've used
    const usedIds = new Set();

    sorted.forEach((entry, i) => {
        const entryId = String(entry.id);
        usedIds.add(entryId);
        
        let row = existingMap.get(entryId);
        const isNew = !row;
        
        if (isNew) {
            row = createFileItem(entry, i, sorted.length);
        } else {
            updateFileItem(row, entry, i, sorted.length);
        }
        
        // Ensure correct position
        const currentChild = fileListEl.children[i];
        if (currentChild !== row) {
            if (isNew) {
                if (currentChild) {
                    fileListEl.insertBefore(row, currentChild);
                } else {
                    fileListEl.appendChild(row);
                }
            } else {
                fileListEl.insertBefore(row, currentChild);
            }
        }
    });

    // Remove items that are no longer in entries
    existingItems.forEach(item => {
        const id = item.dataset.entryId;
        if (id && !usedIds.has(id)) {
            item.remove();
        }
    });

    updateCounts();
}

function createFileItem(entry, index, total) {
    const row = document.createElement("div");
    row.className = "file-item" + (entry.checked ? "" : " unchecked");
    row.dataset.entryId = entry.id;
    
    // Reorder buttons
    const reorder = document.createElement("div");
    reorder.className = "file-reorder";
    const btnUp = document.createElement("button");
    btnUp.innerHTML = "▲";
    btnUp.disabled = index === 0;
    btnUp.addEventListener("click", () => moveEntry(entry.id, -1));
    
    const btnDown = document.createElement("button");
    btnDown.innerHTML = "▼";
    btnDown.disabled = index === total - 1;
    btnDown.addEventListener("click", () => moveEntry(entry.id, 1));
    
    reorder.appendChild(btnUp);
    reorder.appendChild(btnDown);

    // Checkbox
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "file-check";
    cb.checked = entry.checked;
    cb.addEventListener("change", () => {
        entry.checked = cb.checked;
        row.classList.toggle("unchecked", !cb.checked);
        updateCounts();
    });

    // Filename
    const name = document.createElement("span");
    name.className = "file-name";
    name.textContent = entry.file.webkitRelativePath || entry.file.name;
    name.title = entry.file.webkitRelativePath || entry.file.name;

    // Extension badge
    const ext = getExtension(entry.file.name);
    const extBadge = document.createElement("span");
    extBadge.className = "file-ext";
    extBadge.textContent = ext || "—";

    // Remove button
    const rm = document.createElement("button");
    rm.className = "file-remove";
    rm.innerHTML = "✕";
    rm.title = "Remove";
    rm.addEventListener("click", () => {
        entries = entries.filter(e => e.id !== entry.id);
        renderList();
    });

    row.appendChild(reorder);
    row.appendChild(cb);
    row.appendChild(name);
    row.appendChild(extBadge);
    row.appendChild(rm);
    
    return row;
}

function updateFileItem(row, entry, index, total) {
    // Update checked state
    row.className = "file-item" + (entry.checked ? "" : " unchecked");
    
    // Update checkbox
    const cb = row.querySelector(".file-check");
    if (cb && cb.checked !== entry.checked) {
        cb.checked = entry.checked;
    }
    
    // Update reorder buttons
    const reorder = row.querySelector(".file-reorder");
    if (reorder) {
        const btnUp = reorder.children[0];
        const btnDown = reorder.children[1];
        if (btnUp) btnUp.disabled = index === 0;
        if (btnDown) btnDown.disabled = index === total - 1;
    }
}

// ═══════════════════════════════════════════════════════════
// ADD FILES / FOLDERS
// ═══════════════════════════════════════════════════════════

btnAdd.addEventListener("click", () => fileInput.click());
btnAddFolder.addEventListener("click", () => folderInput.click());

function handleInputFiles(files) {
    if (files.length === 0) return;
    
    // Add loading state
    setStatus("Processing files...", "");
    
    let added = 0;
    let skipped = 0;
    for (const f of files) {
        if (isBinaryFile(f)) {
            skipped++;
            continue;
        }
        entries.push({ id: nextId++, file: f, checked: true });
        added++;
    }
    
    renderList();
    
    if (skipped > 0) {
        setStatus(`Added ${added} file(s) (Skipped ${skipped} binary/image files)`, "success");
    } else {
        setStatus(`Added ${added} file(s)`, "success");
    }
}

fileInput.addEventListener("change", () => {
    handleInputFiles(fileInput.files);
    fileInput.value = "";
});

folderInput.addEventListener("change", () => {
    handleInputFiles(folderInput.files);
    folderInput.value = "";
});

// ═══════════════════════════════════════════════════════════
// DRAG AND DROP
// ═══════════════════════════════════════════════════════════

const dropZone = document.getElementById("drop-zone");
let dragCounter = 0;

document.body.addEventListener("dragenter", e => {
    e.preventDefault();
    dragCounter++;
    dropZone.classList.add("active");
});

document.body.addEventListener("dragleave", e => {
    dragCounter--;
    if (dragCounter === 0) {
        dropZone.classList.remove("active");
    }
});

document.body.addEventListener("dragover", e => {
    e.preventDefault();
});

document.body.addEventListener("drop", e => {
    e.preventDefault();
    dragCounter = 0;
    dropZone.classList.remove("active");

    setStatus("Processing dropped files...", "");

    if (e.dataTransfer.items) {
        const items = Array.from(e.dataTransfer.items);
        let added = 0;
        let skipped = 0;

        const processEntry = (entry) => {
            return new Promise((resolve) => {
                if (entry.isFile) {
                    entry.file(f => {
                        if (isBinaryFile(f)) {
                            skipped++;
                        } else {
                            entries.push({ id: nextId++, file: f, checked: true });
                            added++;
                        }
                        resolve();
                    });
                } else if (entry.isDirectory) {
                    const dirReader = entry.createReader();
                    dirReader.readEntries(async dirEntries => {
                        const promises = [];
                        for (let i = 0; i < dirEntries.length; i++) {
                            promises.push(processEntry(dirEntries[i]));
                        }
                        await Promise.all(promises);
                        resolve();
                    });
                } else {
                    resolve();
                }
            });
        };
        
        const allPromises = items.map(item => {
            const entry = item.webkitGetAsEntry();
            if (entry) return processEntry(entry);
            return Promise.resolve();
        });
        
        Promise.all(allPromises).then(() => {
            renderList();
            if (skipped > 0) {
                setStatus(`Added ${added} file(s) (Skipped ${skipped} binary/image files)`, "success");
            } else {
                setStatus(`Added ${added} file(s) via drag & drop`, "success");
            }
        });
    } else {
        handleInputFiles(e.dataTransfer.files);
    }
});

// ═══════════════════════════════════════════════════════════
// CLEAR ALL FILES
// ═══════════════════════════════════════════════════════════

btnClear.addEventListener("click", () => {
    entries = [];
    nextId  = 0;
    filterName.value = "";
    filterExt.value  = "";
    renderList();
    setStatus("Cleared all files", "success");
});

// ═══════════════════════════════════════════════════════════
// SELECTION CONTROLS
// ═══════════════════════════════════════════════════════════

btnCheckAll.addEventListener("click", () => {
    entries.forEach(e => e.checked = true);
    renderList();
    setStatus("All files selected");
});

btnUncheckAll.addEventListener("click", () => {
    entries.forEach(e => e.checked = false);
    renderList();
    setStatus("All files deselected");
});

btnInvert.addEventListener("click", () => {
    entries.forEach(e => e.checked = !e.checked);
    renderList();
    setStatus("Selection inverted");
});

// ═══════════════════════════════════════════════════════════
// SORT
// ═══════════════════════════════════════════════════════════

sortSelect.addEventListener("change", renderList);

// ═══════════════════════════════════════════════════════════
// FILTER BY NAME
// ═══════════════════════════════════════════════════════════

function applyNameFilter() {
    const q = filterName.value.trim().toLowerCase();
    if (!q) return;
    entries.forEach(e => {
        e.checked = e.file.name.toLowerCase().includes(q);
    });
    renderList();
    const matched = entries.filter(e => e.checked).length;
    setStatus(`${matched} file(s) match "${filterName.value.trim()}"`);
}

btnFilterName.addEventListener("click", applyNameFilter);
filterName.addEventListener("keydown", e => { if (e.key === "Enter") applyNameFilter(); });

// ═══════════════════════════════════════════════════════════
// FILTER BY EXTENSION
// ═══════════════════════════════════════════════════════════

function applyExtFilter() {
    let q = filterExt.value.trim().toLowerCase();
    if (!q) return;
    if (!q.startsWith(".")) q = "." + q;
    entries.forEach(e => {
        e.checked = getExtension(e.file.name) === q;
    });
    renderList();
    const matched = entries.filter(e => e.checked).length;
    setStatus(`${matched} file(s) with "${q}" extension`);
}

btnFilterExt.addEventListener("click", applyExtFilter);
filterExt.addEventListener("keydown", e => { if (e.key === "Enter") applyExtFilter(); });

// ═══════════════════════════════════════════════════════════
// GENERATE COMBINED OUTPUT
// ═══════════════════════════════════════════════════════════

async function generateOutput() {
    const toMerge = getSortedEntries().filter(e => e.checked);
    if (toMerge.length === 0) {
        setStatus("No files selected", "error");
        return null;
    }

    const sepPattern = separatorIn.value;
    const parts = [];

    for (let i = 0; i < toMerge.length; i++) {
        const file = toMerge[i].file;
        const relPath = file.webkitRelativePath || file.name;
        
        // Build separator header
        let header = sepPattern ? sepPattern.replace("{name}", relPath) : "";
        if (header) {
            header = (i === 0) ? `${header}\n\n` : `\n\n${header}\n\n`;
        } else {
            header = (i === 0) ? "" : "\n";
        }

        // Read file content
        let content;
        try {
            content = await file.text();
            if (cbRemoveEmpty.checked) {
                content = content.split(/\r?\n/).filter(line => line.trim() !== "").join("\n");
            }
        } catch (err) {
            content = `[Error: could not read — ${err.message}]`;
        }
        
        parts.push(header + content);
    }
    
    return { parts, count: toMerge.length };
}

// ═══════════════════════════════════════════════════════════
// COPY TO CLIPBOARD
// ═══════════════════════════════════════════════════════════

btnCopy.addEventListener("click", async () => {
    btnCopy.classList.add("loading");
    setStatus("Generating output...");
    
    const result = await generateOutput();
    btnCopy.classList.remove("loading");
    
    if (!result) return;
    
    try {
        const blob = new Blob(result.parts, { type: "text/plain;charset=utf-8" });
        const text = await blob.text();
        await navigator.clipboard.writeText(text);
        setStatus(`✓ Copied ${result.count} files to clipboard`, "success");
    } catch(e) {
        setStatus(`Clipboard error: ${e.message}`, "error");
    }
});

btnCopyList.addEventListener("click", async () => {
    const toMerge = getSortedEntries().filter(e => e.checked);
    if (toMerge.length === 0) {
        setStatus("No files selected", "error");
        return;
    }
    const list = toMerge.map(e => e.file.webkitRelativePath || e.file.name).join('\n');
    try {
        await navigator.clipboard.writeText(list);
        setStatus(`✓ Copied ${toMerge.length} file paths to clipboard`, "success");
    } catch(e) {
        setStatus(`Clipboard error: ${e.message}`, "error");
    }
});

// ═══════════════════════════════════════════════════════════
// DOWNLOAD COMBINED FILE
// ═══════════════════════════════════════════════════════════

btnMerge.addEventListener("click", async () => {
    const filename = filenameIn.value.trim() || "combined_output.txt";
    
    btnMerge.classList.add("loading");
    setStatus("Generating output...");
    
    const result = await generateOutput();
    btnMerge.classList.remove("loading");
    
    if (!result) return;

    try {
        const blob = new Blob(result.parts, { type: "text/plain;charset=utf-8" });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement("a");
        a.href     = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        setStatus(`✓ Merged ${result.count} files → ${filename}`, "success");
    } catch(e) {
        setStatus(`Error: ${e.message}`, "error");
    }
});
