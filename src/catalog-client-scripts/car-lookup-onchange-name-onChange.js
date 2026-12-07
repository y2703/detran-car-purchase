function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading) {
        return;
    }

    var name = (g_form.getValue('car_name') || '').trim();
    var chassi = (g_form.getValue('car_chassi') || '').trim().toUpperCase();

    g_form.hideFieldMsg('car_chassi', true);
    g_form.setValue('car_info', '');

    if (!name || !chassi) {
        return;
    }
    if (chassi.length !== 17) {
        g_form.showFieldMsg('car_chassi', 'O chassi deve ter exatamente 17 caracteres.', 'error');
        return;
    }

    var ga = new GlideAjax('x_1385592_detran_0.CarApiAjax');
    ga.addParam('sysparm_name', 'getCarInfo');
    ga.addParam('sysparm_car_name', name);
    ga.addParam('sysparm_car_chassi', chassi);
    ga.getXMLAnswer(function(answer) {
        var r;
        try {
            r = JSON.parse(answer);
        } catch (e) {
            r = { success: false, message: 'Não foi possível consultar o veículo agora. Tente novamente.' };
        }
        if (r.success) {
            g_form.setValue('car_info', r.carInfo);
        } else {
            g_form.setValue('car_info', '');
            g_form.showFieldMsg('car_chassi', r.message, 'error');
        }
    });
}
