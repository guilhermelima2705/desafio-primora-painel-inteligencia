import test from 'node:test';
import assert from 'node:assert/strict';
import { gestaoDisponivel } from '../../src/api/gestaoConfig.js';
const nuvem={desenvolvimento:false,modo:'demonstracao',origem:'https://demo.example.org',origemDemonstracao:'https://demo.example.org',baseUrl:'https://api.example.org'};
test('demonstração publicada exige habilitação e origem explícitas',()=>{
 assert.equal(gestaoDisponivel(nuvem),true);
 for(const mudanca of [{modo:undefined},{origem:'https://outra.example.org'},{origemDemonstracao:undefined},{baseUrl:'http://api.example.org'},{baseUrl:'https://localhost:7246'},{baseUrl:'https://user:senha@api.example.org'}])assert.equal(gestaoDisponivel({...nuvem,...mudanca}),false);
});
test('modo acadêmico publicado continua sem gestão e local continua disponível',()=>{
 assert.equal(gestaoDisponivel({...nuvem,modo:'publico'}),false);
 assert.equal(gestaoDisponivel({desenvolvimento:true,origem:'http://127.0.0.1:5173',baseUrl:'https://localhost:7246'}),true);
});
