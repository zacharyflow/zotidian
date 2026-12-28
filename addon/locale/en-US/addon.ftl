menuitem-sync-note =
    .label = Create/Update Obsidian Note
menuitem-sync-notes =
    .label = Create/Update Obsidian Notes
filepicker-vault-title = Select folder for Obsidian literature notes
filepicker-base-title = Select folder for Obsidian Base (.base) files
alert-invalid-dir-title = Warning
alert-invalid-dir-body = Failed to create/update notes. Please select a valid directory.
alert-invalid-base-dir-body = Failed to prepare the Obsidian Base (.base) directory. Please check your Zotidian settings.
export-no-valid-items = No regular literature items selected.
export-success =
    { $count ->
        [one] Created/updated { $count } literature note in Obsidian.
       *[other] Created/updated { $count } literature notes in Obsidian.
    }
export-partial-fail = Created/updated { $succeeded } notes ({ $failed } failed). Check error console for details.
