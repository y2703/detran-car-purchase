var CarApiService = Class.create();
CarApiService.prototype = {
    initialize: function() {
        this.REST_NAME = 'Detran Car API';
        this.REST_METHOD = 'Get Car';
        this.TIMEOUT_MS = 10000;
    },

    getCar: function(name, chassi) {
        var out = {
            success: false,
            message: '',
            car: null,
            carInfo: ''
        };
        name = (name || '').toString().trim();
        chassi = (chassi || '').toString().trim().toUpperCase();

        if (!name || !chassi) {
            out.message = 'Informe o nome e o chassi do veículo.';
            return out;
        }
        if (!/^[A-Za-z0-9 ]{1,40}$/.test(name)) {
            out.message = 'Nome do carro inválido: use apenas letras, números e espaços.';
            return out;
        }
        if (!/^[A-Z0-9]{17}$/.test(chassi)) {
            out.message = 'Chassi inválido: deve ter exatamente 17 letras ou números.';
            return out;
        }

        try {
            var rm = new sn_ws.RESTMessageV2(this.REST_NAME, this.REST_METHOD);
            rm.setStringParameterNoEscape('name', name);
            rm.setStringParameterNoEscape('chassi', chassi);
            rm.setHttpTimeout(this.TIMEOUT_MS);
            var res = rm.execute();
            var status = res.getStatusCode();

            if (res.haveError() || status != 200) {
                gs.error('[CarApiService] HTTP ' + status + ' - ' + res.getErrorMessage());
                out.message = 'Não foi possível consultar a base de veículos do Detran no momento (HTTP ' + status + '). Tente novamente em instantes.';
                return out;
            }

            var list = JSON.parse(res.getBody()).result || [];
            if (list.length === 0) {
                out.message = 'Veículo não encontrado. Confira se o nome e o chassi estão exatamente iguais à lista oficial.';
                return out;
            }
            if (list.length > 1) {
                gs.warn('[CarApiService] Mais de um registro para ' + name + ' / ' + chassi);
                out.message = 'Foram encontrados registros duplicados para este veículo. Contate o Detran.';
                return out;
            }

            var car = this._map(list[0]);
            if (!car.ownerUserId) {
                gs.warn('[CarApiService] Proprietário não localizado: ' + car.ownerName + ' (' + car.ownerSysId + ')');
                out.message = 'O proprietário deste veículo não está cadastrado no sistema. Contate o Detran.';
                return out;
            }

            out.success = true;
            out.car = car;
            out.carInfo = this.formatCarInfo(car);
        } catch (e) {
            gs.error('[CarApiService] Exceção: ' + e.message);
            out.message = 'Erro inesperado ao consultar o veículo. Tente novamente.';
        }
        return out;
    },

    formatCarInfo: function(car) {
        return 'Dados do Carro\n' +
            'Nome do Carro: ' + car.name + '\n' +
            'Modelo: ' + car.model + '\n' +
            'Marca: ' + car.brand + '\n' +
            'Cor: ' + car.color + '\n' +
            'Chassi: ' + car.chassi + '\n' +
            'Ano: ' + car.modelYear + '\n' +
            'Ano de Fabricação: ' + car.manufactureYear + '\n' +
            'Valor atual da tabela FIPE: ' + car.fipe + '\n' +
            'UF: ' + car.uf;
    },

    resolveOwner: function(sysId, displayName) {
        var user = new GlideRecord('sys_user');
        if (sysId && user.get(sysId) && user.getValue('active') == '1') {
            return user.getUniqueValue();
        }
        if (displayName) {
            user = new GlideRecord('sys_user');
            user.addQuery('name', displayName);
            user.addActiveQuery();
            user.setLimit(1);
            user.query();
            if (user.next()) {
                return user.getUniqueValue();
            }
        }
        return '';
    },

    _val: function(field) {
        if (field === null || field === undefined) return '';
        return (typeof field === 'object') ? (field.value || '') : field.toString();
    },

    _display: function(field) {
        if (field === null || field === undefined) return '';
        return (typeof field === 'object') ? (field.display_value || '') : field.toString();
    },

    _map: function(r) {
        var ownerSysId = this._val(r.u_proprietario);
        var ownerName = this._display(r.u_proprietario);
        return {
            name: this._val(r.u_car_name),
            model: this._val(r.u_modelo),
            brand: this._val(r.u_marca),
            color: this._val(r.u_cor),
            chassi: this._val(r.u_chassi),
            modelYear: this._val(r.u_ano_modelo),
            manufactureYear: this._val(r.u_ano_fabricacao),
            fipe: this._val(r.u_valor_tabela_fipe),
            uf: this._val(r.u_uf).toUpperCase(),
            ownerSysId: ownerSysId,
            ownerName: ownerName,
            ownerUserId: this.resolveOwner(ownerSysId, ownerName)
        };
    },

    parseMoney: function(raw) {
        var clean = (raw || '').toString().replace(/R\$/gi, '').replace(/\s/g, '');
        if (clean.indexOf(',') > -1) {
            clean = clean.replace(/\./g, '').replace(',', '.');
        } else if (/^\d{1,3}(\.\d{3})+$/.test(clean)) {
            clean = clean.replace(/\./g, '');
        }
        if (!/^\d+(\.\d{1,2})?$/.test(clean)) {
            return 0;
        }
        return parseFloat(clean);
    },


    type: 'CarApiService'
};
