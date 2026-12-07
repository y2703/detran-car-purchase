function onSubmit() {
    var info = g_form.getValue('car_info');
    if (!info) {
        g_form.showFieldMsg('car_chassi', 'Consulte um veículo válido (nome e chassi) antes de enviar a oferta.', 'error');
        return false;
    }

    var raw = (g_form.getValue('purchase_offer') || '').toString().trim();
    var clean = raw.replace(/R\$/gi, '').replace(/\s/g, '');
    if (clean.indexOf(',') > -1) {
        clean = clean.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(clean)) {
        clean = clean.replace(/\./g, '');
    }

    var valid = /^\d+(\.\d{1,2})?$/.test(clean) && parseFloat(clean) > 0;
    if (!valid) {
        g_form.showFieldMsg('purchase_offer', 'Informe um valor de oferta maior que zero.', 'error');
        return false;
    }
    return true;
}
