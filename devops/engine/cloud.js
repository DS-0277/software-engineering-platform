/*
 * The invented cloud provider of the course, "harbour-cloud/harbour": what each OpenTofu resource accepts.
 * F = changing it forces a replacement, R = required, C = worked out by the cloud, S = secret.
 */
(function () {
  'use strict';
  function a(type, flags, more) { flags = flags || ''; return Object.assign({ Type: type, Required: /R/.test(flags), Computed: /C/.test(flags), ForceNew: /F/.test(flags), Sensitive: /S/.test(flags) }, more || {}); }
  function b(attrs) { return { Block: attrs }; }
  var SIZES = ['small', 'medium', 'large', 'xlarge'];
  window.OPS_CLOUD = {
    harbour_network: { Prefix: 'net', Secs: 2, Attrs: { id: a('string', 'C'), name: a('string', 'R'), cidr: a('string', 'RF'), tags: a('map(string)') } },
    harbour_subnet: { Prefix: 'sub', Secs: 1, Attrs: { id: a('string', 'C'), name: a('string', 'R'), network_id: a('string', 'RF'), cidr: a('string', 'RF'), zone: a('string', 'F', { Default: 'a' }), tags: a('map(string)') } },
    harbour_firewall: { Prefix: 'fw', Secs: 2, Attrs: { id: a('string', 'C'), name: a('string', 'R'), network_id: a('string', 'RF'), rule: b({ port: a('number', 'R'), protocol: a('string', '', { Default: 'tcp' }), source: a('string', 'R'), description: a('string') }) } },
    harbour_server: { Prefix: 'srv', Secs: 24, Attrs: { id: a('string', 'C'), name: a('string', 'R'), size: a('string', '', { Default: 'small', Values: SIZES }), image: a('string', 'RF'), subnet_id: a('string', 'F'), firewall_ids: a('set(string)'), user_data: a('string', 'F'), public: a('bool', '', { Default: false }), private_ip: a('string', 'C'), public_ip: a('string', 'C'), tags: a('map(string)') } },
    harbour_database: { Prefix: 'db', Secs: 95, Attrs: { id: a('string', 'C'), name: a('string', 'RF'), engine: a('string', 'RF', { Values: ['postgres', 'mysql'] }), version: a('string', 'R'), size: a('string', '', { Default: 'small', Values: SIZES }), storage_gb: a('number', '', { Default: 20 }), backup_days: a('number', '', { Default: 7 }), password: a('string', 'S'), subnet_id: a('string', 'F'), endpoint: a('string', 'C'), port: a('number', 'C'), tags: a('map(string)') } },
    harbour_bucket: { Prefix: 'bkt', Secs: 2, Attrs: { id: a('string', 'C'), name: a('string', 'RF'), versioning: a('bool', '', { Default: false }), public: a('bool', '', { Default: false }), url: a('string', 'C'), tags: a('map(string)') } },
    harbour_load_balancer: { Prefix: 'lb', Secs: 31, Attrs: { id: a('string', 'C'), name: a('string', 'R'), subnet_id: a('string', 'F'), server_ids: a('list(string)'), ip: a('string', 'C'), listener: b({ port: a('number', 'R'), target_port: a('number', 'R'), protocol: a('string', '', { Default: 'http' }) }), tags: a('map(string)') } },
    harbour_dns_record: { Prefix: 'dns', Secs: 1, Attrs: { id: a('string', 'C'), zone: a('string', 'RF'), name: a('string', 'RF'), type: a('string', 'F', { Default: 'A', Values: ['A', 'CNAME', 'TXT'] }), value: a('string', 'R'), ttl: a('number', '', { Default: 300 }) } },
    harbour_cluster: { Prefix: 'k8s', Secs: 240, Attrs: { id: a('string', 'C'), name: a('string', 'RF'), version: a('string', 'R'), node_count: a('number', '', { Default: 3 }), node_size: a('string', '', { Default: 'medium', Values: SIZES }), subnet_id: a('string', 'F'), endpoint: a('string', 'C'), tags: a('map(string)') } },
    random_password: { Prefix: 'pw', Secs: 0, Attrs: { id: a('string', 'C'), length: a('number', 'RF'), special: a('bool', 'F', { Default: true }), password: a('string', 'CS') } },
    terraform_data: { Prefix: 'data', Secs: 0, Attrs: { id: a('string', 'C'), input: a('any'), triggers_replace: a('any', 'F') } },
    'data.harbour_image': { Attrs: { id: a('string', 'C'), name: a('string', 'R') } },
    'data.harbour_zones': { Attrs: { id: a('string', 'C'), names: a('list(string)', 'C') } }
  };
  window.OPS_CLOUD_DATA = { harbour_image: { id: 'img-ubuntu-2604' }, harbour_zones: { id: 'zones', names: ['a', 'b', 'c'] } };
})();
