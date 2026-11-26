  // =====================================================
  //  HEALTH TIPS: categories, search, tip of the day, save
  // =====================================================
  const tips = [
    {id:1, cat:'hygiene',  icon:'bi-droplet-half',      color:'c-blue',
      en:{t:'Wash Your Hands Properly', s:'Clean hands stop many infections like diarrhoea, cold and flu.',
          p:['Use soap and clean water and rub for at least 20 seconds.','Wash before eating, cooking and feeding a child.','Wash after using the toilet, coughing or touching animals.','Keep your nails short and clean.'],
          w:'Seek care if diarrhoea or vomiting lasts more than a day or the person is very weak.'},
      ta:{t:'கைகளை சரியாகக் கழுவுங்கள்', s:'சுத்தமான கைகள் வயிற்றுப்போக்கு, சளி, காய்ச்சல் போன்ற பல நோய்களைத் தடுக்கும்.',
          p:['சோப்பு மற்றும் சுத்தமான நீரைப் பயன்படுத்தி குறைந்தது 20 வினாடிகள் தேய்த்துக் கழுவுங்கள்.','சாப்பிடுவதற்கு முன், சமைப்பதற்கு முன் மற்றும் குழந்தைக்கு உணவு ஊட்டுவதற்கு முன் கழுவுங்கள்.','கழிப்பறை பயன்படுத்திய பின், இருமிய பின் அல்லது விலங்குகளைத் தொட்ட பின் கழுவுங்கள்.','நகங்களை குட்டையாகவும் சுத்தமாகவும் வைத்திருங்கள்.'],
          w:'வயிற்றுப்போக்கு அல்லது வாந்தி ஒரு நாளுக்கு மேல் நீடித்தால் அல்லது மிகவும் சோர்வாக இருந்தால் மருத்துவரைப் பாருங்கள்.'}},
    {id:2, cat:'hygiene',  icon:'bi-moisture',          color:'c-teal',
      en:{t:'Drink Safe Water', s:'Unsafe water causes typhoid, cholera and jaundice.',
          p:['Boil water for at least 1 minute or use a clean filter.','Store drinking water in a clean, covered container.','Use a clean cup with a handle to take water out.','For loose motions, give ORS solution after every loose stool.'],
          w:'Go to the nearest health centre if there is blood in the stool, high fever or signs of dehydration (dry mouth, very little urine).'},
      ta:{t:'பாதுகாப்பான குடிநீரைப் பருகுங்கள்', s:'பாதுகாப்பற்ற நீர் டைபாய்டு, காலரா, மஞ்சள்காமாலையை உண்டாக்கும்.',
          p:['தண்ணீரை குறைந்தது 1 நிமிடம் கொதிக்க வைக்கவும் அல்லது சுத்தமான வடிகட்டியைப் பயன்படுத்தவும்.','குடிநீரை சுத்தமான, மூடிய பாத்திரத்தில் சேமிக்கவும்.','தண்ணீர் எடுக்க கைப்பிடி உள்ள சுத்தமான குவளையைப் பயன்படுத்தவும்.','வயிற்றுப்போக்கு இருந்தால் ஒவ்வொரு முறை மலம் கழித்த பின்பும் ORS கரைசல் கொடுக்கவும்.'],
          w:'மலத்தில் இரத்தம், அதிக காய்ச்சல் அல்லது நீரிழப்பு அறிகுறிகள் (வறண்ட வாய், மிகக் குறைந்த சிறுநீர்) இருந்தால் அருகிலுள்ள சுகாதார நிலையத்திற்குச் செல்லுங்கள்.'}},
    {id:3, cat:'nutrition',icon:'bi-basket2-fill',      color:'c-green',
      en:{t:'Eat a Balanced Diet', s:'Local, seasonal food gives the energy and nutrients your body needs.',
          p:['Fill half your plate with vegetables and fruits.','Eat dal, pulses, eggs, milk or fish every day for protein.','Choose millets and whole grains instead of only polished rice.','Cut down on salt, sugar and fried food.'],
          w:'Talk to a doctor if you often feel weak, tired or look pale. You may need an iron or vitamin check.'},
      ta:{t:'சமச்சீர் உணவை உண்ணுங்கள்', s:'உள்ளூர், பருவகால உணவு உடலுக்குத் தேவையான ஆற்றலையும் ஊட்டச்சத்துகளையும் தரும்.',
          p:['உங்கள் தட்டில் பாதியை காய்கறிகள், பழங்களால் நிரப்புங்கள்.','புரதத்திற்காக தினமும் பருப்பு, பயறு, முட்டை, பால் அல்லது மீன் உண்ணுங்கள்.','வெறும் பாலிஷ் செய்த அரிசிக்குப் பதிலாக சிறுதானியங்கள் மற்றும் முழு தானியங்களைத் தேர்ந்தெடுங்கள்.','உப்பு, சர்க்கரை மற்றும் எண்ணெயில் பொரித்த உணவைக் குறையுங்கள்.'],
          w:'அடிக்கடி பலவீனம், சோர்வு அல்லது வெளிறிய தோற்றம் இருந்தால் மருத்துவரிடம் பேசுங்கள். இரும்பு அல்லது வைட்டமின் பரிசோதனை தேவைப்படலாம்.'}},
    {id:4, cat:'mother',   icon:'bi-gender-female',     color:'c-pink',
      en:{t:'Care During Pregnancy', s:'Regular check-ups keep both mother and baby healthy.',
          p:['Register the pregnancy at your nearest health centre early.','Go for at least 4 antenatal check-ups.','Take iron and folic acid tablets as advised.','Eat well, rest enough and plan the delivery at a health facility.'],
          w:'Get help at once for bleeding, severe headache, blurred vision, swelling of the face or hands, fits, or if the baby stops moving. Call 108.'},
      ta:{t:'கர்ப்ப காலப் பராமரிப்பு', s:'தொடர்ச்சியான பரிசோதனைகள் தாயையும் குழந்தையையும் ஆரோக்கியமாக வைக்கும்.',
          p:['கர்ப்பத்தை உங்கள் அருகிலுள்ள சுகாதார நிலையத்தில் ஆரம்பத்திலேயே பதிவு செய்யுங்கள்.','குறைந்தது 4 முறை கர்ப்பகால பரிசோதனைக்குச் செல்லுங்கள்.','அறிவுறுத்தியபடி இரும்பு மற்றும் ஃபோலிக் அமில மாத்திரைகளை எடுத்துக்கொள்ளுங்கள்.','நன்றாக உண்ணுங்கள், போதுமான ஓய்வு எடுங்கள், சுகாதார நிலையத்தில் பிரசவத்தைத் திட்டமிடுங்கள்.'],
          w:'இரத்தப்போக்கு, கடுமையான தலைவலி, மங்கலான பார்வை, முகம் அல்லது கைகளில் வீக்கம், வலிப்பு அல்லது குழந்தை அசைவு நின்றால் உடனே உதவி பெறுங்கள். 108-ஐ அழையுங்கள்.'}},
    {id:5, cat:'mother',   icon:'bi-emoji-smile-fill',  color:'c-orange',
      en:{t:'Child Care & Vaccination', s:'The first years decide a child\'s health for life.',
          p:['Follow the vaccination card and do not miss any dose.','Give only breast milk for the first 6 months.','From 6 months, start soft home-cooked foods along with breast milk.','Track weight and height at the health centre or anganwadi.'],
          w:'See a doctor quickly if a baby has fast breathing, fever with fits, refuses feeds, or is very sleepy.'},
      ta:{t:'குழந்தை பராமரிப்பும் தடுப்பூசியும்', s:'முதல் சில ஆண்டுகள் குழந்தையின் வாழ்நாள் ஆரோக்கியத்தை தீர்மானிக்கும்.',
          p:['தடுப்பூசி அட்டையைப் பின்பற்றி எந்த தவணையையும் தவறவிடாதீர்கள்.','முதல் 6 மாதங்கள் தாய்ப்பால் மட்டும் கொடுங்கள்.','6 மாதத்திலிருந்து தாய்ப்பாலுடன் மென்மையான வீட்டில் சமைத்த உணவைத் தொடங்குங்கள்.','சுகாதார நிலையம் அல்லது அங்கன்வாடியில் எடை மற்றும் உயரத்தைக் கண்காணியுங்கள்.'],
          w:'குழந்தைக்கு வேகமான சுவாசம், வலிப்புடன் காய்ச்சல், பால் குடிக்க மறுத்தல் அல்லது அதிக தூக்கம் இருந்தால் உடனே மருத்துவரைப் பாருங்கள்.'}},
    {id:6, cat:'seasonal', icon:'bi-bug-fill',          color:'c-red',
      en:{t:'Prevent Dengue & Mosquito Bites', s:'Mosquitoes breed in stored clean water. Stopping them helps stop dengue and malaria.',
          p:['Do not let water collect in pots, tyres, coconut shells or coolers.','Keep one dry day a week: empty and scrub water containers.','Cover water tanks and use mosquito nets or repellent.','Wear full-sleeved clothes in the morning and evening.'],
          w:'Fever with severe body pain, rash, bleeding gums or vomiting needs a doctor the same day. Do not take aspirin or ibuprofen without a doctor\'s advice.'},
      ta:{t:'டெங்கு மற்றும் கொசுக்கடியைத் தடுங்கள்', s:'கொசுக்கள் தேங்கிய சுத்தமான நீரில் பெருகும். அவற்றைத் தடுத்தால் டெங்கு, மலேரியா தடுக்கப்படும்.',
          p:['பானைகள், டயர்கள், தேங்காய் ஓடுகள், கூலர்களில் நீர் தேங்க விடாதீர்கள்.','வாரத்தில் ஒரு நாளை உலர் நாளாக வைத்து நீர்ப் பாத்திரங்களைக் காலி செய்து தேய்த்துக் கழுவுங்கள்.','நீர்த் தொட்டிகளை மூடி வைத்து கொசு வலை அல்லது கொசு விரட்டியைப் பயன்படுத்துங்கள்.','காலை மற்றும் மாலையில் முழுக்கைச் சட்டை அணியுங்கள்.'],
          w:'கடுமையான உடல் வலி, தடிப்பு, ஈறுகளில் இரத்தம் அல்லது வாந்தியுடன் காய்ச்சல் இருந்தால் அன்றே மருத்துவரைப் பாருங்கள். மருத்துவர் ஆலோசனை இல்லாமல் ஆஸ்பிரின் அல்லது ஐபுப்ரோஃபென் எடுக்காதீர்கள்.'}},
    {id:7, cat:'seasonal', icon:'bi-sun-fill',          color:'c-orange',
      en:{t:'Stay Safe in Summer Heat', s:'Heat can cause dehydration and heat stroke, especially for farm workers, children and the elderly.',
          p:['Drink water often, even if you are not thirsty.','Avoid hard work outdoors between 12 noon and 3 pm.','Wear light, loose cotton clothes and cover your head.','Buttermilk, lemon water and ORS help replace lost salts.'],
          w:'Very high fever, confusion, fainting or no sweating is an emergency. Move the person to shade, cool the body with water and call 108.'},
      ta:{t:'கோடை வெயிலில் பாதுகாப்பாக இருங்கள்', s:'வெப்பம் நீரிழப்பையும் வெப்பத் தாக்கத்தையும் ஏற்படுத்தலாம், குறிப்பாக விவசாயத் தொழிலாளர்கள், குழந்தைகள், முதியவர்களுக்கு.',
          p:['தாகம் இல்லாவிட்டாலும் அடிக்கடி தண்ணீர் குடியுங்கள்.','மதியம் 12 மணி முதல் 3 மணி வரை வெளியில் கடின வேலையைத் தவிர்க்கவும்.','லேசான, தளர்வான பருத்தி ஆடைகளை அணிந்து தலையை மூடிக்கொள்ளுங்கள்.','மோர், எலுமிச்சை நீர் மற்றும் ORS இழந்த உப்புகளை ஈடுசெய்ய உதவும்.'],
          w:'மிக அதிக காய்ச்சல், குழப்பம், மயக்கம் அல்லது வியர்வை இல்லாதது அவசர நிலை. நபரை நிழலுக்கு மாற்றி, நீரால் உடலைக் குளிர்வித்து 108-ஐ அழையுங்கள்.'}},
    {id:8, cat:'life',     icon:'bi-heart-pulse-fill',  color:'c-red',
      en:{t:'Keep Your Heart & Blood Pressure Healthy', s:'High blood pressure often has no symptoms, so check it regularly.',
          p:['Walk or do light exercise for 30 minutes most days.','Use less salt and avoid packaged salty snacks.','Do not smoke or chew tobacco, and limit alcohol.','Check blood pressure and sugar at least once a year after age 30.'],
          w:'Chest pain or pressure, sudden weakness on one side, or trouble speaking is an emergency. Call 108 immediately.'},
      ta:{t:'இதயத்தையும் இரத்த அழுத்தத்தையும் ஆரோக்கியமாக வைத்திருங்கள்', s:'உயர் இரத்த அழுத்தத்திற்கு பெரும்பாலும் அறிகுறிகள் இல்லை, எனவே தவறாமல் பரிசோதியுங்கள்.',
          p:['பெரும்பாலான நாட்களில் 30 நிமிடம் நடக்கவும் அல்லது லேசான உடற்பயிற்சி செய்யவும்.','உப்பைக் குறைத்து, பாக்கெட் உப்புச் சிற்றுண்டிகளைத் தவிர்க்கவும்.','புகைபிடிக்காதீர்கள், புகையிலை மெல்லாதீர்கள், மதுவைக் குறையுங்கள்.','30 வயதுக்குப் பிறகு ஆண்டுக்கு ஒருமுறையாவது இரத்த அழுத்தம் மற்றும் சர்க்கரையைப் பரிசோதியுங்கள்.'],
          w:'நெஞ்சு வலி அல்லது அழுத்தம், ஒரு பக்கம் திடீர் பலவீனம் அல்லது பேசுவதில் சிரமம் அவசர நிலை. உடனே 108-ஐ அழையுங்கள்.'}},
    {id:9, cat:'life',     icon:'bi-moon-stars-fill',   color:'c-purple',
      en:{t:'Look After Your Mind', s:'Mental health is as important as physical health.',
          p:['Sleep 7 to 8 hours and keep a regular routine.','Talk to family or friends when you feel worried or low.','Take short breaks, walk outdoors and breathe slowly.','Avoid alcohol and drugs to cope with stress.'],
          w:'If you feel sad or hopeless for more than 2 weeks, or have thoughts of harming yourself, talk to a doctor or a trusted person today.'},
      ta:{t:'மனநலத்தைப் பேணுங்கள்', s:'மனநலம் உடல்நலத்தைப் போலவே முக்கியம்.',
          p:['7 முதல் 8 மணி நேரம் தூங்கி ஒழுங்கான நாள்முறையை வைத்திருங்கள்.','கவலை அல்லது சோர்வு தோன்றும்போது குடும்பத்தினர் அல்லது நண்பர்களிடம் பேசுங்கள்.','சிறிய இடைவேளைகள் எடுத்து வெளியில் நடந்து மெதுவாக சுவாசியுங்கள்.','மன அழுத்தத்தைச் சமாளிக்க மது அல்லது போதைப்பொருட்களைத் தவிர்க்கவும்.'],
          w:'2 வாரங்களுக்கு மேல் சோகமாக அல்லது நம்பிக்கையற்றதாக உணர்ந்தால், அல்லது உங்களை நீங்களே காயப்படுத்தும் எண்ணங்கள் இருந்தால், இன்றே மருத்துவர் அல்லது நம்பிக்கைக்குரிய நபரிடம் பேசுங்கள்.'}}
  ];
  const tpCats = [['all','tpAll'], ['hygiene','tpHyg'], ['nutrition','tpNut'], ['mother','tpMom'], ['seasonal','tpSea'], ['life','tpLife'], ['saved','tpSaved']];
  let tpTab = 'all', tpQ = '';
  let tpSaved = new Set();
  try { tpSaved = new Set(JSON.parse(localStorage.getItem('rc_saved_tips') || '[]')); } catch (err) {}
  const tpPersist = () => { try { localStorage.setItem('rc_saved_tips', JSON.stringify([...tpSaved])); } catch (err) {} };
  const tpCatKey = {hygiene:'tpHyg', nutrition:'tpNut', mother:'tpMom', seasonal:'tpSea', life:'tpLife'};

  function renderTips(l){
    const t = T[l];
    const dayIdx = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000) % tips.length;
    const td = tips[dayIdx];
    document.getElementById('tipDay').innerHTML = `
      <div class="ti"><i class="bi bi-lightbulb-fill"></i></div>
      <div class="flex-grow-1"><div class="small fw-bold text-success">${t.tpDay}</div>
        <div class="fw-bold fs-5">${td[l].t}</div><div class="text-secondary">${td[l].s}</div></div>
      <button class="btn btn-green px-4" data-tid="${td.id}">${t.tpRead}</button>`;

    document.getElementById('tpTabs').innerHTML = tpCats.map(([id, k]) => {
      const n = tips.filter(x => id === 'all' || (id === 'saved' ? tpSaved.has(x.id) : x.cat === id)).length;
      return `<button type="button" class="htab ${tpTab === id ? 'active' : ''}" data-tptab="${id}">${t[k]}<small>(${n})</small></button>`;
    }).join('');

    const q = tpQ.trim().toLowerCase();
    const list = tips.filter(x => (tpTab === 'all' || (tpTab === 'saved' ? tpSaved.has(x.id) : x.cat === tpTab)) &&
      (!q || (x.en.t + ' ' + x.en.s + ' ' + x.ta.t + ' ' + x.ta.s).toLowerCase().includes(q)));
    document.getElementById('tpList').innerHTML = list.length ? list.map(x => `
      <div class="col-md-6 col-xl-4"><div class="hcard">
        <div class="d-flex align-items-start gap-3">
          <div class="h-ic ${x.color}"><i class="bi ${x.icon}"></i></div>
          <div class="flex-grow-1"><div class="meta">${t[tpCatKey[x.cat]]}</div><div class="hn">${x[l].t}</div></div>
          <button class="tip-save ${tpSaved.has(x.id) ? 'on' : ''}" data-tsave="${x.id}" aria-label="Save">
            <i class="bi ${tpSaved.has(x.id) ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i></button>
        </div>
        <div class="meta">${x[l].s}</div>
        <div class="mt-auto pt-2"><button class="btn btn-outline-green btn-sm px-3" data-tid="${x.id}">${t.tpRead}</button></div>
      </div></div>`).join('')
      : `<div class="col-12 text-center text-secondary py-4">${tpTab === 'saved' && !q ? t.tpNoSaved : t.tpEmpty}</div>`;
  }

  function openTip(id){
    const x = tips.find(y => y.id === id), l = document.documentElement.lang, t = T[l];
    document.getElementById('tmTitle').textContent = x[l].t;
    document.getElementById('tmBody').innerHTML = `<p class="text-secondary">${x[l].s}</p>
      <ul class="list-unstyled tip-list">${x[l].p.map(p => `<li><i class="bi bi-check-circle-fill"></i><span>${p}</span></li>`).join('')}</ul>
      <div class="alert alert-danger py-2 small mb-0"><b><i class="bi bi-exclamation-triangle-fill"></i> ${t.tpWarn}</b><br>${x[l].w}</div>`;
    document.getElementById('tmFoot').innerHTML = `<button class="btn btn-outline-green me-auto" data-bs-dismiss="modal">${t.apClose}</button>
      <button class="btn btn-green" data-tdoc="1"><i class="bi bi-person-badge"></i> ${t.tpTalk}</button>`;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('tipModal')).show();
  }

  document.getElementById('tpQ').addEventListener('input', e => { tpQ = e.target.value; renderTips(L_()); });
  document.addEventListener('click', e => {
    let el;
    if ((el = e.target.closest('[data-tptab]')))      { tpTab = el.dataset.tptab; renderTips(L_()); }
    else if ((el = e.target.closest('[data-tsave]'))) {
      const id = +el.dataset.tsave; tpSaved.has(id) ? tpSaved.delete(id) : tpSaved.add(id);
      tpPersist(); renderTips(L_());
    }
    else if ((el = e.target.closest('[data-tid]')))   openTip(+el.dataset.tid);
    else if (e.target.closest('[data-tdoc]')) {
      bootstrap.Modal.getOrCreateInstance(document.getElementById('tipModal')).hide();
      switchPane('find');
    }
  });

