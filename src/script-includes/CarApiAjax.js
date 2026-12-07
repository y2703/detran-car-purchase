var CarApiAjax = Class.create();
CarApiAjax.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    getCarInfo: function() {
        var name = this.getParameter('sysparm_car_name');
        var chassi = this.getParameter('sysparm_car_chassi');
        var result = new CarApiService().getCar(name, chassi);

        var resp = {
            success: result.success,
            message: result.message,
            carInfo: result.carInfo || ''
        };

        if (result.success && result.car.ownerUserId == gs.getUserID()) {
            resp.success = false;
            resp.carInfo = '';
            resp.message = 'Você é o proprietário deste veículo e não pode fazer uma oferta para ele.';
        }
        return JSON.stringify(resp);
    },

    type: 'CarApiAjax'
});
