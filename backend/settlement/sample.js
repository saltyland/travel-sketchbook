import {demoPeople} from '../../domain/trip.js';
const everyone = demoPeople.map(p=>p.id);
export const sample = {
  version: 1,
  people: demoPeople,
  expenses:[
    {id:'tea',title:'お茶とおやつ',currency:'TWD',amount:36000,date:'',status:'paid',payer:'me',members:everyone},
    {id:'ride',title:'タクシー',currency:'TWD',amount:51000,date:'',status:'paid',payer:'guest-1',members:everyone},
    {id:'rooms',title:'青葉ハウス',currency:'JPY',amount:18000,date:'',status:'paid',payer:'guest-2',members:everyone}
  ],
  transfers: [],
};
