import { ref, computed } from 'vue'

export const date = computed(() => new Date());
export const currentMonth = computed(() => {
    return date.value.getMonth();
});
export const currentYear = computed(() => {
    return date.value.getFullYear();
});

export const activeMonth = ref(currentMonth.value);
export const activeYear = ref(currentYear.value);

/**
 * Decrease active month by 1.
 */
export function handleDecrementMonth() {
    if (0 === activeMonth.value) {
        activeMonth.value = 11;
        activeYear.value--;
    }
    else {
        activeMonth.value--;
    }
}

/**
 * Increase active month by 1.
 */
export function handleIncrementMonth() {
    if (11 === activeMonth.value) {
        activeMonth.value = 0;
        activeYear.value++;
    }
    else {
        activeMonth.value++;
    }
}