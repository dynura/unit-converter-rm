// Unit configuration mappings matrices
const unitsMap = {
    temperature: { c: 'Celsius', f: 'Fahrenheit', k: 'Kelvin' },
    length: { mm: 'Millimeter', cm: 'Centimeter', m: 'Meter', km: 'Kilometer', inch: 'Inch', foot: 'Foot', yard: 'Yard', mile: 'Mile' },
    weight: { mg: 'Milligram', g: 'Gram', kg: 'Kilogram', oz: 'Ounce', lb: 'Pound' }
};

class CustomDropdown {
    constructor(elementId, onChangeCallback = null) {
        this.dropdown = document.getElementById(elementId);
        this.trigger = this.dropdown.querySelector('.dropdown-trigger');
        this.menu = this.dropdown.querySelector('.dropdown-menu');
        this.valueDisplay = this.dropdown.querySelector('.dropdown-value');
        this.onChange = onChangeCallback;
        this.items = [];
        this.activeIndex = -1;

        this.initEvents();
        this.refreshItemsData();
    }

    refreshItemsData() {
        this.items = Array.from(this.menu.querySelectorAll('.dropdown-item'));
    }

    initEvents() {
        this.trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            this.dropdown.classList.contains('open') ? this.close() : this.open();
        });

        this.trigger.addEventListener('keydown', (e) => this.handleNavigation(e));

        window.addEventListener('click', () => {
            if (this.dropdown.classList.contains('open')) this.close();
        });
    }

    open() {
        this.dropdown.classList.add('open');
        this.trigger.setAttribute('aria-expanded', 'true');
        const selectedIdx = this.items.findIndex(item => item.getAttribute('aria-selected') === 'true');
        this.highlight(selectedIdx >= 0 ? selectedIdx : 0);
    }

    close() {
        this.dropdown.classList.remove('open');
        this.trigger.setAttribute('aria-expanded', 'false');
        this.removeHighlights();
        this.activeIndex = -1;
    }

    select(index) {
        const target = this.items[index];
        if (!target || target.classList.contains('disabled')) return;

        this.items.forEach(item => item.setAttribute('aria-selected', 'false'));
        target.setAttribute('aria-selected', 'true');
        this.valueDisplay.textContent = target.textContent;

        this.close();
        this.trigger.focus();

        if (this.onChange) this.onChange(target.getAttribute('data-value'));
    }

    highlight(index) {
        this.removeHighlights();
        if (index < 0 || index >= this.items.length || this.items[index].classList.contains('disabled')) return;
        this.activeIndex = index;
        this.items[this.activeIndex].classList.add('focused');
        this.trigger.setAttribute('aria-activedescendant', `opt-${index}`);
    }

    removeHighlights() {
        this.items.forEach(item => item.classList.remove('focused'));
    }

    handleNavigation(e) {
        const isOpen = this.dropdown.classList.contains('open');
        switch (e.key) {
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (isOpen && this.activeIndex >= 0) this.select(this.activeIndex);
                else this.open();
                break;
            case 'ArrowDown':
                e.preventDefault();
                if (!isOpen) this.open();
                else {
                    let nextIdx = this.activeIndex;
                    do {
                        nextIdx = (nextIdx + 1) % this.items.length;
                    } while (this.items[nextIdx].classList.contains('disabled') && nextIdx !== this.activeIndex);
                    this.highlight(nextIdx);
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                if (!isOpen) this.open();
                else {
                    let prevIdx = this.activeIndex;
                    do {
                        prevIdx = (prevIdx - 1 + this.items.length) % this.items.length;
                    } while (this.items[prevIdx].classList.contains('disabled') && prevIdx !== this.activeIndex);
                    this.highlight(prevIdx);
                }
                break;
            case 'Escape':
            case 'Tab':
                if (isOpen) { e.preventDefault(); this.close(); }
                break;
        }
    }

    getValue() {
        const selected = this.items.find(item => item.getAttribute('aria-selected') === 'true');
        return selected ? selected.getAttribute('data-value') : null;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const valueInput = document.getElementById('value-input');
    const convertBtn = document.getElementById('convertBtn');
    const resultDisplay = document.getElementById('resultDisplay');
    const themeToggle = document.getElementById('theme-toggle');

    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        themeToggle.textContent = isDark ? 'DARK' : 'LIGHT';
    });

    function renderUnitItems(category, menuElement) {
        menuElement.innerHTML = '';
        Object.entries(unitsMap[category]).forEach(([key, label], index) => {
            const li = document.createElement('li');
            li.className = 'dropdown-item';
            li.setAttribute('role', 'option');
            li.setAttribute('data-value', key);
            li.setAttribute('aria-selected', 'false');
            li.textContent = label;
            menuElement.appendChild(li);
        });
    }

    function enforceUniqueUnits() {
        const fromVal = fromDropdown.getValue();
        const toVal = toDropdown.getValue();

        // Check and disable overlapping selections in 'From' panel
        fromDropdown.items.forEach(item => {
            if (item.getAttribute('data-value') === toVal) {
                item.classList.add('disabled');
            } else {
                item.classList.remove('disabled');
            }
        });

        // Check and disable overlapping selections in 'To' panel
        toDropdown.items.forEach(item => {
            if (item.getAttribute('data-value') === fromVal) {
                item.classList.add('disabled');
            } else {
                item.classList.remove('disabled');
            }
        });
    }

    function syncUnitsLayout(category) {
        const fromMenu = document.querySelector('#dropdown-from .dropdown-menu');
        const toMenu = document.querySelector('#dropdown-to .dropdown-menu');
        
        renderUnitItems(category, fromMenu);
        renderUnitItems(category, toMenu);

        fromDropdown.refreshItemsData();
        toDropdown.refreshItemsData();

        fromDropdown.select(0);
        if (toDropdown.items.length > 1) toDropdown.select(1);
        
        enforceUniqueUnits();
    }

    // Initialize Dropdowns with tracking callback dependencies
    const fromDropdown = new CustomDropdown('dropdown-from', () => enforceUniqueUnits());
    const toDropdown = new CustomDropdown('dropdown-to', () => enforceUniqueUnits());
    const categoryDropdown = new CustomDropdown('dropdown-category', (selectedCategory) => {
        syncUnitsLayout(selectedCategory);
    });

    // Universal Click Event Delegator Matrix for Dropdown Menus
    ['dropdown-category', 'dropdown-from', 'dropdown-to'].forEach(id => {
        const dropdownObj = id === 'dropdown-category' ? categoryDropdown : (id === 'dropdown-from' ? fromDropdown : toDropdown);
        document.getElementById(id).querySelector('.dropdown-menu').addEventListener('click', (e) => {
            const item = e.target.closest('.dropdown-item');
            if (!item || item.classList.contains('disabled')) return;
            e.stopPropagation();
            const idx = dropdownObj.items.indexOf(item);
            dropdownObj.select(idx);
        });
    });

    convertBtn.addEventListener('click', async () => {
        const payload = {
            category: categoryDropdown.getValue(),
            value: valueInput.value,
            fromUnit: fromDropdown.getValue(),
            toUnit: toDropdown.getValue()
        };

        resultDisplay.textContent = 'Processing transaction...';

        try {
            const res = await fetch('/api/convert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.error) {
                resultDisplay.textContent = `Error: ${data.error}`;
            } else {
                const fromLabel = unitsMap[payload.category][payload.fromUnit];
                const toLabel = unitsMap[payload.category][payload.toUnit];
                resultDisplay.textContent = `${payload.value} ${fromLabel} = ${data.result} ${toLabel}`;
            }
        } catch (err) {
            resultDisplay.textContent = 'Server linkage error.';
        }
    });

    // Trigger base layout generation
    syncUnitsLayout('temperature');
});