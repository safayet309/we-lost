
/* We Lost - Shared Incident Categories */

(function (window) {
    'use strict';

    const TABLE = 'incident_categories';

    async function getActiveCategories() {
        const client = window.WeLostSupabase;

        if (!client) {
            throw new Error('Supabase connection unavailable.');
        }

        const { data, error } = await client
            .from(TABLE)
            .select('category_name')
            .eq('is_active', true)
            .order('category_name', { ascending: true });

        if (error) throw error;

        return (data || []).map(item => item.category_name);
    }

    async function loadIntoSelect(select, placeholder) {
        if (!select) return [];

        const previousValue = select.value;
        const categories = await getActiveCategories();

        const fragment = document.createDocumentFragment();

        const firstOption = document.createElement('option');
        firstOption.value = '';
        firstOption.textContent = placeholder || 'Select category';

        fragment.appendChild(firstOption);

        categories.forEach(category => {
            const option = document.createElement('option');

            option.value = category;
            option.textContent = category;

            fragment.appendChild(option);
        });

        // Preserve old category values in existing records.
        if (previousValue && !categories.includes(previousValue)) {
            const legacyOption = document.createElement('option');

            legacyOption.value = previousValue;
            legacyOption.textContent = previousValue + ' (existing record)';

            fragment.appendChild(legacyOption);
        }

        select.replaceChildren(fragment);

        if (previousValue) {
            select.value = previousValue;
        }

        return categories;
    }

    window.WeLostIncidentCategories = {
        getActiveCategories,
        loadIntoSelect
    };

})(window);
