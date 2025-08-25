<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { useCsv } from '../composables/useCsv';
import { useLedger } from '../composables/useLedger';
import Button from '../components/Button.vue';

const { importFromCsv } = useCsv();
const { importEntries } = useLedger();

const fileName = ref("Select file");
const disableImport = ref(true);
const importInput = useTemplateRef('import-input');

/**
 * Set file name, toggle import on change.
 * 
 * @param event 
 */
function handleFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && 0 < input.files.length) {
        fileName.value = input.files[0].name;
        disableImport.value = false;
    }
    else {
        fileName.value = "Select file";
        disableImport.value = true;
    }
}

</script>

<template>
    <div class="text-center mb-2">
        <label for="import-input" class="cursor-pointer mr-2">
            {{ fileName }}
            <input id="import-input" class="w-0 h-0 overflow-hidden" type="file" accept=".csv" ref="import-input"
                @change="handleFileChange" />
        </label>
        <Button label="Import" @click="importFromCsv(importInput?.files, importEntries)" :disabled="disableImport" />
    </div>
    <p class="text-center text-sm text-gray-500">This removes all existing data.</p>
</template>