
/* We Lost - Admin Category Management */

(function () {
    'use strict';

    let client;

    const form = document.getElementById('category-form');
    const input = document.getElementById('category-name');
    const button = document.getElementById('add-category-button');
    const feedback = document.getElementById('category-feedback');
    const list = document.getElementById('category-list');
    const count = document.getElementById('category-count');

    function message(text, isError) {
        feedback.textContent = text;

        feedback.style.color = isError
            ? 'var(--danger)'
            : 'var(--success)';
    }

    function render(items) {
        list.replaceChildren();

        count.textContent =
            items.length + (items.length === 1
                ? ' category'
                : ' categories');

        if (!items.length) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');

            cell.colSpan = 2;
            cell.className = 'table-message';
            cell.textContent = 'No categories found.';

            row.appendChild(cell);
            list.appendChild(row);

            return;
        }

        items.forEach(item => {
            const row = document.createElement('tr');

            const name = document.createElement('td');
            name.textContent = item.category_name;

            const status = document.createElement('td');
            const badge = document.createElement('span');

            badge.className = 'status';
            badge.textContent = 'Active';

            status.appendChild(badge);

            row.appendChild(name);
            row.appendChild(status);

            list.appendChild(row);
        });
    }

    async function loadCategories() {
        const { data, error } = await client
            .from('incident_categories')
            .select('id, category_name, is_active')
            .eq('is_active', true)
            .order('category_name', {
                ascending: true
            });

        if (error) throw error;

        render(data || []);
    }

    async function init() {

        client = window.WeLostSupabase;

        if (!client) {
            message('Supabase connection unavailable.', true);
            return;
        }

        // Verify admin login
        const { data, error } = await client.auth.getUser();

        const user = data && data.user;

        if (error || !user) {
            window.location.replace('login.html');
            return;
        }

        if (user.app_metadata?.role !== 'admin') {
            await client.auth.signOut();
            window.location.replace('login.html');
            return;
        }

        // Load existing categories
        await loadCategories();

        // Add new category
        form.addEventListener('submit', async function (event) {

            event.preventDefault();

            const name = input.value.trim().replace(/\s+/g, ' ');

            if (name.length < 2) {
                message(
                    'Category name must contain at least 2 characters.',
                    true
                );
                input.focus();
                return;
            }

            button.disabled = true;

            message('Adding category...', false);

            try {

                const { error } = await client
                    .from('incident_categories')
                    .insert({
                        category_name: name,
                        is_active: true
                    });

                if (error) {
                    if (error.code === '23505') {
                        throw new Error(
                            'This category already exists.'
                        );
                    }

                    throw error;
                }

                input.value = '';

                message(
                    'Category added successfully!',
                    false
                );

                await loadCategories();

                input.focus();

            } catch (error) {

                message(
                    error.message || 'Could not add category.',
                    true
                );

            } finally {

                button.disabled = false;

            }

        });
    }

    document.addEventListener('DOMContentLoaded', function () {

        init().catch(function (error) {

            message(
                'Could not load categories: ' + error.message,
                true
            );

            list.textContent = 'Categories could not be loaded.';

        });

    });

})();
