function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading) {
        return;
    }

    g_form.hideFieldMsg('purchase_offer', true);

    var raw = (newValue || '').toString().trim();
    if (!raw) {
        return;
    }

    var clean = raw.replace(/R\$/gi, '').replace(/\s/g, '');
    if (clean.indexOf(',') > -1) {
        clean = clean.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(clean)) {
        clean = clean.replace(/\./g, '');
    }

    var valid = /^\d+(\.\d{1,2})?$/.test(clean) && parseFloat(clean) > 0;
    if (!valid) {
        g_form.showFieldMsg('purchase_offer', 'Informe um valor maior que zero. Exemplo: 150000,00', 'error');
    }
}
