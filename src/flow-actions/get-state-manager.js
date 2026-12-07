(function execute(inputs, outputs) {
    outputs.manager = '';
    var data = inputs.decision_result;
    if (typeof data === 'string') { data = JSON.parse(data); }
    if (!data || !data.record || !data.record.sysId) { return; }
    var res = new GlideRecord('sys_decision_multi_result');
    if (!res.get(data.record.sysId)) { return; }
    var label = res.getValue('label') || '';
    var pos = label.indexOf(':');
    var name = (pos > -1 ? label.substring(pos + 1) : label).trim();
    if (!name) { return; }
    var usr = new GlideRecord('sys_user');
    usr.addQuery('name', name);
    usr.addActiveQuery();
    usr.setLimit(1);
    usr.query();
    if (usr.next()) { outputs.manager = usr.getUniqueValue(); }
})(inputs, outputs);
