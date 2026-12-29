// ========================================================
// CATEGORY ICONS: one line icon and colour per kind of category
// ========================================================
// A category stores the id of its icon. `words` choose the icon from a typed name,
// in English, Malayalam, or Malayalam written in English letters.
//
// Drawings are from Lucide (https://lucide.dev):
// ISC License
//
// Copyright (c) 2026 Lucide Icons and Contributors
//
// Permission to use, copy, modify, and/or distribute this software for any
// purpose with or without fee is hereby granted, provided that the above
// copyright notice and this permission notice appear in all copies.
//
// THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
// WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
// MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
// ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
// WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
// ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
// OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

const CATEGORY_ICONS = {
  food: {
    label: 'Food', color: '#e07b1a',
    words: 'food,meal,lunch,dinner,breakfast,restaurant,hotel,canteen,mess,biriyani,biryani,mandi,curry,oonu,choru,bhakshanam,ഭക്ഷണ,ഊണ്,ചോറ്,ബിരിയാണി,ഹോട്ടൽ',
    svg: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7"/>'
  },
  coffee: {
    label: 'Tea & coffee', color: '#a8672f',
    words: 'coffee,cafe,tea,chaya,chai,kaapi,kappi,juice,drink,ചായ,കാപ്പി,ജ്യൂസ്',
    svg: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>'
  },
  snacks: {
    label: 'Snacks', color: '#c98a0c',
    words: 'snack,bakery,biscuit,cake,sweet,chocolate,ice cream,palaharam,kadi,പലഹാര,ബേക്കറി,കേക്ക്,മധുര,ഐസ്ക്രീം',
    svg: '<path d="M11 17h.01"/><path d="M11.496 2c.324-.016.558.292.529.615a4 4 0 0 0 4.235 4.368.713.713 0 0 1 .758.757 4 4 0 0 0 4.366 4.237c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2"/><path d="M12 12h.01"/><path d="M16 16h.01"/><path d="M16 3h.01"/><path d="M21 4h.01"/><path d="M21 8h.01"/><path d="M7 14h.01"/><path d="M9 8h.01"/>'
  },
  groceries: {
    label: 'Groceries', color: '#2f9e44',
    words: 'grocer,supermarket,provision,kirana,palacharakku,sadhanam,saadhanam,പലചരക്ക്,സാധന,സൂപ്പർമാർക്കറ്റ്',
    svg: '<path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18"/><path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25"/><circle cx="18" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>'
  },
  vegetables: {
    label: 'Vegetables', color: '#e07b1a',
    words: 'vegetable,veggie,pachakkari,പച്ചക്കറി',
    svg: '<path d="M15 16a1 1 0 0 0-7-7q-4 4-5.987 12.385a.5.5 0 0 0 .602.602Q11 20 15 16l-3-3"/><path d="M15 9q4 4 7 0-3-4-7 0 4-4 0-7-4 3 0 7"/><path d="m8 15-2.58-2.58"/>'
  },
  fruit: {
    label: 'Fruit', color: '#dc3f4d',
    words: 'fruit,pazham,പഴം,പഴങ്ങൾ,ഫ്രൂട്ട്',
    svg: '<path d="M12 6.528V3a1 1 0 0 1 1-1"/><path d="M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21"/>'
  },
  fish: {
    label: 'Fish', color: '#0f9aa8',
    words: 'fish,seafood,meen,മീൻ,മത്സ്യ',
    svg: '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6s6.06 2.54 7 6c-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>'
  },
  meat: {
    label: 'Meat', color: '#a8672f',
    words: 'meat,chicken,beef,mutton,irachi,kozhi,ഇറച്ചി,ചിക്കൻ,ബീഫ്,കോഴി',
    svg: '<path d="M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"/><path d="m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"/>'
  },
  milk: {
    label: 'Milk', color: '#3b6ef0',
    words: 'milk,dairy,curd,egg,paal,പാൽ,തൈര്,മുട്ട',
    svg: '<path d="M8 2h8"/><path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/>'
  },
  water: {
    label: 'Water', color: '#0f9aa8',
    words: 'water,vellam,വെള്ളം,കുടിവെള്ള',
    svg: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05"/><path d="M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>'
  },
  fuel: {
    label: 'Fuel', color: '#dc3f4d',
    words: 'fuel,petrol,diesel,പെട്രോൾ,ഡീസൽ,ഇന്ധന',
    svg: '<path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5"/><path d="M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16"/><path d="M2 21h13"/><path d="M3 9h11"/>'
  },
  gas: {
    label: 'Cooking gas', color: '#e07b1a',
    words: 'gas,lpg,cylinder,ഗ്യാസ്,സിലിണ്ടർ',
    svg: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>'
  },
  transport: {
    label: 'Transport', color: '#3b6ef0',
    words: 'transport,bus,ticket,commute,fare,ബസ്,ടിക്കറ്റ്',
    svg: '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>'
  },
  taxi: {
    label: 'Taxi & auto', color: '#c98a0c',
    words: 'taxi,cab,uber,ola,auto,rickshaw,ഓട്ടോ,ടാക്സി',
    svg: '<path d="M10 2h4"/><path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"/><path d="M7 14h.01"/><path d="M17 14h.01"/><rect width="18" height="8" x="3" y="10" rx="2"/><path d="M5 18v2"/><path d="M19 18v2"/>'
  },
  car: {
    label: 'Car', color: '#5b62e0',
    words: 'car,vehicle,vandi,വണ്ടി,കാർ,വാഹന',
    svg: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>'
  },
  bike: {
    label: 'Bike', color: '#8b5cf6',
    words: 'bike,scooter,scooty,motorcycle,ബൈക്ക്,സ്കൂട്ടർ',
    svg: '<path d="m18 14-1-3"/><path d="m3 9 6 2a2 2 0 0 1 2-2h2a2 2 0 0 1 1.99 1.81"/><path d="M8 17h3a1 1 0 0 0 1-1 6 6 0 0 1 6-6 1 1 0 0 0 1-1v-.75A5 5 0 0 0 17 5"/><circle cx="19" cy="17" r="3"/><circle cx="5" cy="17" r="3"/>'
  },
  cycle: {
    label: 'Bicycle', color: '#2f9e44',
    words: 'bicycle,cycle,സൈക്കിൾ',
    svg: '<path d="M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17"/><circle cx="16" cy="5" r="1" fill="currentColor"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/>'
  },
  vehicle: {
    label: 'Repair & service', color: '#64748b',
    words: 'service,repair,mechanic,workshop,maintenance,spare,റിപ്പയർ,സർവീസ്,വർക്ക്ഷോപ്പ്',
    svg: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>'
  },
  train: {
    label: 'Train', color: '#3b6ef0',
    words: 'train,railway,metro,ട്രെയിൻ,മെട്രോ',
    svg: '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="m9 15-1-1"/><path d="m15 15 1-1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3"/><path d="m16 19 2 3"/>'
  },
  trip: {
    label: 'Trip', color: '#0f9aa8',
    words: 'trip,travel,tour,flight,holiday,vacation,yathra,yatra,യാത്ര,ട്രിപ്പ്,ടൂർ,വിമാന',
    svg: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2"/>'
  },
  parking: {
    label: 'Parking & toll', color: '#3b6ef0',
    words: 'parking,toll,പാർക്കിംഗ്,ടോൾ',
    svg: '<path d="M9 12h4a2 2 0 0 0 0-4H9.5a.5.5 0 0 0-.5.5V16"/><circle cx="12" cy="12" r="10"/>'
  },
  home: {
    label: 'Home', color: '#5b62e0',
    words: 'home,house,housing,rent,flat,room,hostel,veedu,veed,vaadaka,vadaka,വീട്,വീട,വാടക,മുറി,ഹോസ്റ്റൽ',
    svg: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
  },
  furniture: {
    label: 'Furniture', color: '#a8672f',
    words: 'furniture,sofa,bed,mattress,ഫർണിച്ചർ,കട്ടിൽ',
    svg: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2"/><path d="M20 18v2"/><path d="M12 4v9"/>'
  },
  construction: {
    label: 'Building work', color: '#64748b',
    words: 'construct,building,hardware,cement,paint,plumb,carpent,veedupani,വീടുപണി,വീട് പണി,സിമന്റ്,പെയിന്റ്',
    svg: '<path d="m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/>'
  },
  electricity: {
    label: 'Electricity', color: '#c98a0c',
    words: 'electricity,electric bill,electrical,current,kseb,power bill,കറന്റ്,കരണ്ട്,വൈദ്യുതി',
    svg: '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"/>'
  },
  bill: {
    label: 'Bills', color: '#c98a0c',
    words: 'bill,utilit,tax,fine,ബിൽ,ബില്ല്,ടാക്സ്,നികുതി',
    svg: '<path d="M13 16H8"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"/>'
  },
  wifi: {
    label: 'Internet', color: '#3b6ef0',
    words: 'wifi,wi-fi,internet,broadband,fiber,data pack,വൈഫൈ,ഇന്റർനെറ്റ്',
    svg: '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>'
  },
  phone: {
    label: 'Phone', color: '#8b5cf6',
    words: 'phone,mobile,recharge,sim,jio,airtel,ഫോൺ,മൊബൈൽ,റീചാർജ്',
    svg: '<rect x="6" y="2" width="12" height="20" rx="2" ry="2"/><path d="M12 18h.01"/>'
  },
  gadgets: {
    label: 'Gadgets', color: '#64748b',
    words: 'gadget,laptop,computer,electronics,software,camera,കമ്പ്യൂട്ടർ,ലാപ്ടോപ്പ്',
    svg: '<path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/>'
  },
  ott: {
    label: 'TV & subscriptions', color: '#dc3f4d',
    words: 'ott,tv,netflix,hotstar,youtube,spotify,subscription,prime video,ടിവി',
    svg: '<path d="m17 2-5 5-5-5"/><rect width="20" height="15" x="2" y="7" rx="2"/>'
  },
  movies: {
    label: 'Movies', color: '#8b5cf6',
    words: 'movie,cinema,film,theatre,theater,entertain,fun,സിനിമ',
    svg: '<path d="m12.296 3.464 3.02 3.956"/><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m6.18 5.276 3.1 3.899"/>'
  },
  games: {
    label: 'Games', color: '#5b62e0',
    words: 'game,gaming,playstation,ഗെയിം',
    svg: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5"/>'
  },
  sports: {
    label: 'Sports', color: '#e07b1a',
    words: 'sport,football,cricket,badminton,turf,swimming,കളി,ഫുട്ബോൾ,ക്രിക്കറ്റ്',
    svg: '<path d="M11 7a16 16 20 0 1 10.98 4.362"/><path d="M12 12a13 13 0 0 1-8.66 5"/><path d="M16.83 13.634a16 16 0 0 1-9.267 7.328"/><path d="M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10"/><path d="M8.17 15.366a16 16 0 0 1-1.713-11.69"/><circle cx="12" cy="12" r="10"/>'
  },
  gym: {
    label: 'Fitness', color: '#dc3f4d',
    words: 'gym,fitness,workout,protein,yoga,ജിം,യോഗ',
    svg: '<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/>'
  },
  music: {
    label: 'Music', color: '#d1478f',
    words: 'music,song,concert,പാട്ട്',
    svg: '<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/>'
  },
  shopping: {
    label: 'Shopping', color: '#d1478f',
    words: 'shopping,shop,amazon,flipkart,meesho,purchase,ഷോപ്പിംഗ്,ഷോപ്പിങ്',
    svg: '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>'
  },
  fashion: {
    label: 'Clothes', color: '#8b5cf6',
    words: 'cloth,dress,shirt,fashion,tailor,textile,vasthram,thuni,വസ്ത്ര,തുണി,ഡ്രസ്',
    svg: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/>'
  },
  shoes: {
    label: 'Shoes', color: '#a8672f',
    words: 'shoe,sandal,chappal,footwear,cheruppu,ചെരുപ്പ്,ഷൂ',
    svg: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0"/><path d="M16 17h4"/><path d="M4 13h4"/>'
  },
  salon: {
    label: 'Haircut', color: '#0f9aa8',
    words: 'salon,saloon,hair,haircut,barber,parlour,parlor,mudi,സലൂൺ,മുടി,ബാർബർ',
    svg: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>'
  },
  beauty: {
    label: 'Beauty', color: '#d1478f',
    words: 'beauty,cosmetic,makeup,perfume,attar,athar,skincare,അത്തർ,ബ്യൂട്ടി',
    svg: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>'
  },
  jewellery: {
    label: 'Jewellery', color: '#c98a0c',
    words: 'jewel,gold,diamond,silver,swarnam,സ്വർണ',
    svg: '<path d="M10.5 3 8 9l4 13 4-13-2.5-6"/><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"/><path d="M2 9h20"/>'
  },
  laundry: {
    label: 'Laundry', color: '#3b6ef0',
    words: 'laundry,washing,ironing,dry clean,അലക്ക്',
    svg: '<path d="M3 6h3"/><path d="M17 6h.01"/><rect width="18" height="20" x="3" y="2" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"/>'
  },
  cleaning: {
    label: 'Cleaning', color: '#0f9aa8',
    words: 'cleaning,cleaner,maid,housekeeping,ക്ലീനിംഗ്',
    svg: '<path d="m16 22-1-4"/><path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1"/><path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z"/><path d="m8 22 1-4"/>'
  },
  health: {
    label: 'Medicine', color: '#dc3f4d',
    words: 'health,medic,pharmacy,tablet,marunnu,മരുന്ന്,ആരോഗ്യ',
    svg: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7"/><path d="m8.5 8.5 7 7"/>'
  },
  clinic: {
    label: 'Doctor', color: '#0f9aa8',
    words: 'doctor,hospital,clinic,dental,dentist,scan,ashupathri,ആശുപത്രി,ഡോക്ടർ',
    svg: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>'
  },
  education: {
    label: 'Study', color: '#5b62e0',
    words: 'educat,study,studies,school,college,course,tuition,exam,class,fees,madrasa,padanam,പഠന,സ്കൂൾ,കോളേജ്,ട്യൂഷൻ,മദ്രസ,ഫീസ്',
    svg: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>'
  },
  books: {
    label: 'Books', color: '#a8672f',
    words: 'book,stationery,notebook,kitab,pusthakam,പുസ്തക,കിതാബ്',
    svg: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>'
  },
  kids: {
    label: 'Kids', color: '#d1478f',
    words: 'kids,kid,baby,child,diaper,toys,kutti,kunju,കുട്ടി,കുഞ്ഞ്',
    svg: '<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M15 12h.01"/><path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/><path d="M9 12h.01"/>'
  },
  family: {
    label: 'Family', color: '#8b5cf6',
    words: 'family,parents,umma,vappa,uppa,amma,achan,wife,brother,sister,aniyan,friend,kudumbam,കുടുംബ,ഉമ്മ,വാപ്പ,ഉപ്പ,അമ്മ,അച്ഛ,കൂട്ടുകാ',
    svg: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>'
  },
  pets: {
    label: 'Pets', color: '#a8672f',
    words: 'pet,cat,dog,poocha,പൂച്ച,വളർത്തു',
    svg: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z"/>'
  },
  garden: {
    label: 'Garden & farm', color: '#2f9e44',
    words: 'garden,plant,farm,seeds,krishi,കൃഷി,ചെടി',
    svg: '<path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"/><path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"/><path d="M5 21h14"/>'
  },
  gift: {
    label: 'Gifts', color: '#d1478f',
    words: 'gift,present,birthday,wedding,party,kalyanam,ഗിഫ്റ്റ്,സമ്മാന,കല്യാണ',
    svg: '<path d="M12 7v14"/><path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"/><rect x="3" y="7" width="18" height="4" rx="1"/>'
  },
  charity: {
    label: 'Charity', color: '#2f9e44',
    words: 'charity,donat,zakat,zakath,sadaqa,swadaqa,sadaka,hadya,hadiya,sahayam,സകാത്ത്,സദഖ,സ്വദഖ,ഹദ്യ,ഹദിയ,സംഭാവന,സഹായ',
    svg: '<path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95"/><path d="m2 15 6 6"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91"/>'
  },
  religion: {
    label: 'Religious', color: '#0f9aa8',
    words: 'masjid,mosque,palli,quran,hajj,umrah,ramadan,ramzan,temple,church,പള്ളി,ഹജ്ജ്,ഉംറ,ഖുർആൻ,റമളാൻ,അമ്പല',
    svg: '<path d="M18 5h4"/><path d="M20 3v4"/><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>'
  },
  insurance: {
    label: 'Insurance', color: '#2f9e44',
    words: 'insur,policy,lic,ഇൻഷുറൻസ്',
    svg: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'
  },
  loan: {
    label: 'Loan & bank', color: '#64748b',
    words: 'loan,emi,bank,debt,interest,kadam,ലോൺ,കടം,ബാങ്ക്',
    svg: '<path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>'
  },
  card: {
    label: 'Card', color: '#5b62e0',
    words: 'credit card,debit card,card,കാർഡ്',
    svg: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/><path d="M6 14h2"/>'
  },
  savings: {
    label: 'Savings', color: '#d1478f',
    words: 'saving,deposit,chitty,chitti,kuri,സമ്പാദ്യ,ചിട്ടി,കുറി',
    svg: '<path d="M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z"/><path d="M16 10h.01"/><path d="M2 8v1a2 2 0 0 0 2 2h1"/>'
  },
  investment: {
    label: 'Investment', color: '#2f9e44',
    words: 'invest,stock,mutual fund,share,trading,crypto,profit,dividend,നിക്ഷേപ,ലാഭ,ഓഹരി',
    svg: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>'
  },
  salary: {
    label: 'Salary & work', color: '#3b6ef0',
    words: 'salary,wage,job,work,office,stipend,shambalam,joli,ശമ്പള,ജോലി,കൂലി,ഓഫീസ്',
    svg: '<path d="M12 12h.01"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M22 13a18.15 18.15 0 0 1-20 0"/><rect width="20" height="14" x="2" y="6" rx="2"/>'
  },
  freelance: {
    label: 'Freelance', color: '#8b5cf6',
    words: 'freelance,design,writing,poster,project,editing,ഡിസൈൻ,എഴുത്ത്',
    svg: '<path d="m18 13-.654-4.736a4 4 0 0 0-2.756-3.266l-9.163-2.9a2 2 0 0 0-2.017.493l-.82.819a2 2 0 0 0-.492 2.017l2.9 9.163a4 4 0 0 0 3.266 2.756L13 18"/><path d="M18.648 12.352a1.205 1.205 0 0 1 1.704 0l1.296 1.296a1.205 1.205 0 0 1 0 1.704l-6.296 6.296a1.205 1.205 0 0 1-1.704 0l-1.296-1.296a1.205 1.205 0 0 1 0-1.704z"/><path d="m3 3 6.586 6.586"/><circle cx="11" cy="11" r="2"/>'
  },
  business: {
    label: 'Business', color: '#e07b1a',
    words: 'business,sales,client,customer,kachavadam,കച്ചവട,ബിസിനസ്',
    svg: '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>'
  },
  rental: {
    label: 'Rental income', color: '#c98a0c',
    words: 'rental,lease,tenant',
    svg: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>'
  },
  refund: {
    label: 'Refund', color: '#0f9aa8',
    words: 'refund,cashback,reimburse,റീഫണ്ട്',
    svg: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'
  },
  printing: {
    label: 'Printing', color: '#64748b',
    words: 'print,xerox,photocopy,പ്രിന്റ്',
    svg: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>'
  },
  delivery: {
    label: 'Delivery', color: '#e07b1a',
    words: 'delivery,courier,parcel,postal,post office,shipping,കൊറിയർ,പാർസൽ',
    svg: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'
  },
  money: {
    label: 'Money', color: '#c98a0c',
    words: 'money,cash,bonus,commission,pocket money,income,tips,paisa,panam,പണം,പൈസ,ബോണസ്',
    svg: '<path d="M13.744 17.736a6 6 0 1 1-7.48-7.48"/><path d="M15 6h1v4"/><path d="m6.134 14.768.866-.5 2 3.464"/><circle cx="16" cy="8" r="6"/>'
  },
  general: {
    label: 'Other', color: '#64748b',
    words: 'other,general,misc,മറ്റ്',
    svg: '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>'
  }
};

// The longest word found in the name decides. English words must start a word in the
// name, and short ones must be the whole word: "tea" is not in "team".
const ICON_WORDS = Object.entries(CATEGORY_ICONS)
  .flatMap(([id, icon]) => icon.words.split(',').map(word => ({
    id,
    size: word.length,
    test: /^[a-z]/.test(word)
      ? new RegExp(`(^|[^a-z])${word}${word.length <= 4 ? 's?($|[^a-z])' : ''}`)
      : new RegExp(word)
  })))
  .sort((a, b) => b.size - a.size);

function guessIconId(name) {
  const lower = String(name || '').normalize('NFC').toLowerCase();
  return ICON_WORDS.find(word => word.test.test(lower))?.id || null;
}

function categoryIconSvg(id) {
  const icon = CATEGORY_ICONS[id] || CATEGORY_ICONS.general;
  return `<span class="cat-icon" style="--cat:${icon.color}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon.svg}</svg></span>`;
}
