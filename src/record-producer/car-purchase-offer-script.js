(function executeProducer() {
    var svc = new CarApiService();
    var result = svc.getCar(producer.car_name, producer.car_chassi);

    if (!result.success) {
        gs.addErrorMessage(result.message);
        current.setAbortAction(true);
        return;
    }
    var car = result.car;

    if (car.ownerUserId == gs.getUserID()) {
        gs.addErrorMessage('Você é o proprietário deste veículo e não pode fazer uma oferta para ele.');
        current.setAbortAction(true);
        return;
    }

    var offer = svc.parseMoney(producer.purchase_offer);
    if (offer <= 0) {
        gs.addErrorMessage('Informe um valor de oferta válido, maior que zero.');
        current.setAbortAction(true);
        return;
    }

    var dup = new GlideRecord(current.getTableName());
    dup.addActiveQuery();
    dup.addQuery('car_chassi', car.chassi);
    dup.addQuery('opened_by', gs.getUserID());
    dup.setLimit(1);
    dup.query();
    if (dup.hasNext()) {
        gs.addErrorMessage('Você já possui uma oferta em andamento para este veículo.');
        current.setAbortAction(true);
        return;
    }

    current.setValue('short_description', 'Oferta de compra - ' + car.name + ' (' + car.chassi + ')');
    current.setValue('car_name', car.name);
    current.setValue('car_chassi', car.chassi);
    current.setValue('purchase_offer', 'BRL;' + offer.toFixed(2));
    current.setValue('car_info', svc.formatCarInfo(car));
    current.setValue('brand', car.brand);
    current.setValue('model', car.model);
    current.setValue('color', car.color);
    current.setValue('model_year', parseInt(car.modelYear, 10));
    current.setValue('manufacture_year', parseInt(car.manufactureYear, 10));
    current.setValue('fipe_value', 'BRL;' + car.fipe);
    current.setValue('uf', car.uf);
    current.setValue('seller_decision', '1');
    current.setValue('assigned_to', car.ownerUserId);
})();
