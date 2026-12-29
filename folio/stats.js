/* Snapshot of selected published posts. Never extrapolate an account total. */
window.postSnapshot57=[
 {"id":"BV1CK421h7iW","date":"2024-04-03","views":151865,"coins":1651,"likes":2415,"comments":592,"favorites":469,"shares":984},
 {"id":"BV16t421K7ZB","date":"2024-05-19","views":91966,"coins":2394,"likes":2641,"comments":187,"favorites":499,"shares":900},
 {"id":"BV1UH4y1r75b","date":"2023-10-29","views":40061,"coins":544,"likes":1088,"comments":84,"favorites":79,"shares":145},
 {"id":"BV1G1b26FEh6","date":"2026-08-15","views":28154,"coins":141,"likes":271,"comments":353,"favorites":118,"shares":79},
 {"id":"BV1Vx4y1a7SE","date":"2024-04-13","views":28481,"coins":790,"likes":1058,"comments":150,"favorites":180,"shares":186},
 {"id":"BV1dr421T7vF","date":"2024-07-05","views":26051,"coins":22,"likes":940,"comments":19,"favorites":189,"shares":300},
 {"id":"BV1euY36rEfp","date":"2026-09-11","views":448,"coins":0,"likes":3,"comments":3,"favorites":0,"shares":0},
 {"id":"BV1zTr6YREsm","date":"2025-01-09","views":276,"coins":6,"likes":7,"comments":1,"favorites":1,"shares":3},
 {"id":"BV1vd19YPEGo","date":"2024-10-05","views":715,"coins":8,"likes":24,"comments":3,"favorites":3,"shares":4},
 {"id":"BV1EMH5enEBk","date":"2024-08-30","views":8608,"coins":12,"likes":92,"comments":23,"favorites":19,"shares":42},
 {"id":"BV1BRYneaEji","date":"2024-08-11","views":15380,"coins":231,"likes":453,"comments":74,"favorites":51,"shares":233},
 {"id":"BV1pJ4m1T7r3","date":"2024-06-15","views":12163,"coins":192,"likes":303,"comments":55,"favorites":45,"shares":87},
 {"id":"BV1PU411f7m5","date":"2024-05-13","views":24758,"coins":221,"likes":423,"comments":250,"favorites":49,"shares":72},
 {"id":"BV1aZ421J712","date":"2024-05-01","views":6524,"coins":228,"likes":299,"comments":46,"favorites":51,"shares":50},
 {"id":"BV1NC41137id","date":"2024-04-17","views":9761,"coins":80,"likes":149,"comments":49,"favorites":26,"shares":11},
 {"id":"BV1Tx421D78R","date":"2024-04-05","views":2610,"coins":105,"likes":128,"comments":16,"favorites":17,"shares":8},
 {"id":"BV1N84y1X7bV","date":"2023-11-07","views":7908,"coins":55,"likes":104,"comments":11,"favorites":17,"shares":24},
 {"id":"BV1cGkizFEWf","date":"2026-12-02","views":210,"coins":0,"likes":3,"comments":2,"favorites":1,"shares":1},
 {"id":"BV1uy1BzdE2q","date":"2026-12-02","views":107,"coins":0,"likes":1,"comments":0,"favorites":0,"shares":0},
 {"id":"BV1s32HzMEy2","date":"2026-12-28","views":28775,"coins":654,"likes":998,"comments":218,"favorites":358,"shares":1122}
];
window.sixPosts=window.postSnapshot57.slice(0,6);
window.selection62=(()=>{
 const rows=window.postSnapshot57;
 const total=rows.reduce((sum,row)=>sum+row.views,0);
 const count=rows.length;
 const day='2026.12.29';
 const wan=(total/10000).toFixed(2);
 return Object.freeze({count,total,day,wan});
})();
