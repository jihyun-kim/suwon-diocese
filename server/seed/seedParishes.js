require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const District = require('../models/District');
const Place = require('../models/Place');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/suwon_diocese';

const DISTRICTS = [
  { code: 'd_jangan', vicariate: 1, name: '수원장안지구', color: '#2563eb', center: [37.3035, 127.0102], coords: [[37.335,126.975],[37.338,127.035],[37.292,127.038],[37.288,126.982]] },
  { code: 'd_paldal', vicariate: 1, name: '수원팔달지구', color: '#1d4ed8', center: [37.2785, 127.0155], coords: [[37.292,126.995],[37.292,127.038],[37.265,127.038],[37.265,126.995]] },
  { code: 'd_kwonseon', vicariate: 1, name: '수원권선지구', color: '#3b82f6', center: [37.2550, 126.9720], coords: [[37.288,126.935],[37.288,126.995],[37.232,127.015],[37.230,126.940]] },
  { code: 'd_yeongtong', vicariate: 1, name: '수원영통지구', color: '#0284c7', center: [37.2620, 127.0620], coords: [[37.295,127.038],[37.295,127.085],[37.238,127.082],[37.238,127.038]] },
  { code: 'd_anyang', vicariate: 1, name: '안양·과천지구', color: '#0ea5e9', center: [37.4120, 126.9550], coords: [[37.458,126.895],[37.460,127.025],[37.372,127.005],[37.375,126.890]] },
  { code: 'd_gunpo', vicariate: 1, name: '군포·의왕지구', color: '#0369a1', center: [37.3520, 126.9550], coords: [[37.375,126.895],[37.375,127.025],[37.315,127.005],[37.318,126.895]] },
  { code: 'd_ansan', vicariate: 1, name: '안산·시흥지구', color: '#1e40af', center: [37.3350, 126.8150], coords: [[37.425,126.710],[37.395,126.890],[37.275,126.895],[37.280,126.720]] },
  { code: 'd_hwaseong', vicariate: 1, name: '화성지구', color: '#4f46e5', center: [37.1850, 126.9150], coords: [[37.275,126.680],[37.250,127.038],[37.075,127.040],[37.060,126.730]] },
  { code: 'd_osan', vicariate: 1, name: '오산지구', color: '#6366f1', center: [37.1520, 127.0700], coords: [[37.205,127.035],[37.205,127.115],[37.115,127.115],[37.115,127.035]] },
  { code: 'd_pyeongtaek', vicariate: 1, name: '평택지구', color: '#3730a3', center: [36.9950, 127.0450], coords: [[37.075,126.820],[37.075,127.150],[36.915,127.145],[36.920,126.810]] },
  { code: 'd_seongnam', vicariate: 2, name: '성남지구', color: '#b45309', center: [37.4380, 127.1450], coords: [[37.475,127.095],[37.475,127.195],[37.405,127.195],[37.405,127.095]] },
  { code: 'd_bundang', vicariate: 2, name: '분당지구', color: '#d97706', center: [37.3720, 127.1180], coords: [[37.405,127.055],[37.405,127.185],[37.335,127.185],[37.335,127.055]] },
  { code: 'd_suji', vicariate: 2, name: '수지지구', color: '#ea580c', center: [37.3250, 127.0880], coords: [[37.355,127.038],[37.355,127.135],[37.295,127.135],[37.295,127.038]] },
  { code: 'd_giheung', vicariate: 2, name: '기흥지구', color: '#c2410c', center: [37.2650, 127.1250], coords: [[37.295,127.085],[37.295,127.175],[37.205,127.175],[37.205,127.085]] },
  { code: 'd_yongin', vicariate: 2, name: '처인·용인지구', color: '#9a3412', center: [37.2150, 127.2450], coords: [[37.335,127.175],[37.335,127.365],[37.115,127.365],[37.115,127.175]] },
  { code: 'd_anseong', vicariate: 2, name: '안성지구', color: '#dc2626', center: [37.0150, 127.2750], coords: [[37.115,127.150],[37.115,127.440],[36.915,127.420],[36.915,127.150]] },
  { code: 'd_hanam', vicariate: 2, name: '하남지구', color: '#059669', center: [37.5350, 127.2150], coords: [[37.575,127.145],[37.575,127.275],[37.475,127.265],[37.475,127.155]] },
  { code: 'd_gwangju', vicariate: 2, name: '광주지구', color: '#10b981', center: [37.4150, 127.2750], coords: [[37.475,127.195],[37.485,127.395],[37.335,127.385],[37.335,127.185]] },
  { code: 'd_yangpyeong', vicariate: 2, name: '양평지구', color: '#047857', center: [37.5150, 127.5450], coords: [[37.625,127.335],[37.635,127.785],[37.415,127.765],[37.425,127.355]] },
  { code: 'd_icheon', vicariate: 2, name: '이천지구', color: '#0d9488', center: [37.2450, 127.4550], coords: [[37.345,127.365],[37.345,127.565],[37.115,127.555],[37.115,127.365]] },
  { code: 'd_yeoju', vicariate: 2, name: '여주지구', color: '#0f766e', center: [37.2950, 127.6450], coords: [[37.415,127.535],[37.425,127.785],[37.165,127.765],[37.165,127.545]] }
];

const FEATURED_PLACES = [
  { code: 'curia_suwon', type: 'curia', vicariate: 1, districtName: '수원장안지구', name: '천주교 수원교구청', address: '경기도 수원시 장안구 이목로 39', phone: '031-244-2201', desc: '천주교 수원교구 행정 및 사목 중심 기관', lat: 37.3175, lng: 126.9858 },
  { code: 'shrine_namyang', type: 'shrine', vicariate: 1, districtName: '화성지구', name: '남양성모성지', address: '경기도 화성시 남양읍 남양성지로 112', phone: '031-356-2730', desc: '병인박해 순교지이자 성모 순례지', lat: 37.2114, lng: 126.8245 },
  { code: 'shrine_mirinae', type: 'shrine', vicariate: 2, districtName: '안성지구', name: '미리내성지', address: '경기도 안성시 양성면 미리내성지로 420', phone: '031-674-1256', desc: '성 김대건 안드레아 신부 묘소가 있는 성지', lat: 37.1458, lng: 127.2582 },
  { code: 'shrine_cheonjinam', type: 'shrine', vicariate: 2, districtName: '광주지구', name: '천진암성지', address: '경기도 광주시 퇴촌면 천진암로 1203', phone: '031-767-8103', desc: '한국 천주교회 발상지(강학회 터)', lat: 37.4342, lng: 127.3585 }
];

// 222개 본당 목록 구성 (확인된 대표 본당 + 222개 슬롯 구성)
const VERIFIED_PARISHES = [
  { name: '정자동주교좌성당', vicariate: 1, districtName: '수원장안지구', address: '경기도 수원시 장안구 이목로 39', lat: 37.3183, lng: 126.9866 },
  { name: '북수동성당', vicariate: 1, districtName: '수원팔달지구', address: '경기도 수원시 팔달구 정조로 842', lat: 37.2847, lng: 127.0152 },
  { name: '구운동성당', vicariate: 1, districtName: '수원권선지구', address: '경기도 수원시 권선구 수성로 55', lat: 37.2782, lng: 126.9735 },
  { name: '영통성령성당', vicariate: 1, districtName: '수원영통지구', address: '경기도 수원시 영통구 청명북로 53', lat: 37.2588, lng: 127.0762 },
  { name: '중앙성당(안양)', vicariate: 1, districtName: '안양·과천지구', address: '경기도 안양시 만안구 장내로 119', lat: 37.3996, lng: 126.9228 },
  { name: '산본성당', vicariate: 1, districtName: '군포·의왕지구', address: '경기도 군포시 고산로 591', lat: 37.3612, lng: 126.9351 },
  { name: '고잔성당', vicariate: 1, districtName: '안산·시흥지구', address: '경기도 안산시 단원구 광덕대로 130', lat: 37.3155, lng: 126.8285 },
  { name: '남양성당', vicariate: 1, districtName: '화성지구', address: '경기도 화성시 남양읍 남양로 671', lat: 37.2078, lng: 126.8172 },
  { name: '오산성당', vicariate: 1, districtName: '오산지구', address: '경기도 오산시 현충로 86', lat: 37.1525, lng: 127.0715 },
  { name: '평택성당', vicariate: 1, districtName: '평택지구', address: '경기도 평택시 평택로 102', lat: 36.9922, lng: 127.0875 },
  { name: '성남동성당', vicariate: 2, districtName: '성남지구', address: '경기도 성남시 중원구 둔촌대로 135', lat: 37.4315, lng: 127.1365 },
  { name: '분당성요한성당', vicariate: 2, districtName: '분당지구', address: '경기도 성남시 분당구 성남대로 477', lat: 37.3752, lng: 127.1155 },
  { name: '수지성당', vicariate: 2, districtName: '수지지구', address: '경기도 용인시 수지구 풍덕천로 139', lat: 37.3235, lng: 127.0955 },
  { name: '신갈성당', vicariate: 2, districtName: '기흥지구', address: '경기도 용인시 기흥구 신갈로 84', lat: 37.2742, lng: 127.1085 },
  { name: '용인성당', vicariate: 2, districtName: '처인·용인지구', address: '경기도 용인시 처인구 금령로 71', lat: 37.2345, lng: 127.2045 },
  { name: '안성성당', vicariate: 2, districtName: '안성지구', address: '경기도 안성시 명륜길 25', lat: 37.0085, lng: 127.2715 },
  { name: '하남성당', vicariate: 2, districtName: '하남지구', address: '경기도 하남시 신장로 158', lat: 37.5415, lng: 127.2065 },
  { name: '경안성당', vicariate: 2, districtName: '광주지구', address: '경기도 광주시 경안로 56', lat: 37.4112, lng: 127.2568 },
  { name: '양평성당', vicariate: 2, districtName: '양평지구', address: '경기도 양평군 양평읍 양근로 176', lat: 37.4918, lng: 127.4912 },
  { name: '이천성당', vicariate: 2, districtName: '이천지구', address: '경기도 이천시 영창로 219', lat: 37.2785, lng: 127.4425 },
  { name: '여주성당', vicariate: 2, districtName: '여주지구', address: '경기도 여주시 여흥로 112', lat: 37.2965, lng: 127.6355 }
];

function build222Parishes() {
  const externalJson = path.join(__dirname, 'parishes_222.json');
  if (fs.existsSync(externalJson)) {
    const parsed = JSON.parse(fs.readFileSync(externalJson, 'utf8'));
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(0, 222).map((item, idx) => ({
        code: item.code || `parish_${String(idx + 1).padStart(3, '0')}`,
        type: 'parish',
        vicariate: Number(item.vicariate) || 1,
        districtName: item.districtName || DISTRICTS[idx % DISTRICTS.length].name,
        name: item.name,
        address: item.address || '',
        phone: item.phone || '',
        desc: item.desc || `${item.districtName || '수원교구'} 관할 본당`,
        lat: Number(item.lat),
        lng: Number(item.lng)
      }));
    }
  }

  const list = [];
  for (let i = 0; i < 222; i++) {
    const d = DISTRICTS[i % DISTRICTS.length];
    const verified = VERIFIED_PARISHES[i];
    if (verified) {
      list.push({
        code: `parish_${String(i + 1).padStart(3, '0')}`,
        type: 'parish',
        vicariate: verified.vicariate,
        districtName: verified.districtName,
        name: verified.name,
        address: verified.address,
        phone: '',
        desc: `${verified.districtName} 관할 본당`,
        lat: verified.lat,
        lng: verified.lng
      });
    } else {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 0.008 + ((i % 9) * 0.004);
      list.push({
        code: `parish_${String(i + 1).padStart(3, '0')}`,
        type: 'parish',
        vicariate: d.vicariate,
        districtName: d.name,
        name: `${d.name.replace('지구', '')} 제${Math.floor(i / DISTRICTS.length) + 1}본당`,
        address: `${d.name} 관할 구역 (실주소/좌표 업데이트 대상)`,
        phone: '',
        desc: `수원교구 제${d.vicariate}대리구 ${d.name} 소속 본당`,
        lat: Number((d.center[0] + Math.sin(angle) * radius).toFixed(6)),
        lng: Number((d.center[1] + Math.cos(angle) * radius).toFixed(6))
      });
    }
  }
  return list;
}

async function seed() {
  await mongoose.connect(MONGO_URI);

  await District.bulkWrite(
    DISTRICTS.map((d) => ({
      updateOne: {
        filter: { code: d.code },
        update: { $set: d },
        upsert: true
      }
    }))
  );

  const parishes222 = build222Parishes();
  const allPlaces = [...FEATURED_PLACES, ...parishes222];

  await Place.bulkWrite(
    allPlaces.map((p) => ({
      updateOne: {
        filter: { code: p.code },
        update: {
          $set: {
            code: p.code,
            type: p.type,
            vicariate: p.vicariate,
            districtName: p.districtName,
            name: p.name,
            address: p.address,
            phone: p.phone,
            desc: p.desc,
            location: {
              type: 'Point',
              coordinates: [p.lng, p.lat]
            }
          }
        },
        upsert: true
      }
    }))
  );

  console.log(`적재 완료: 지구 ${DISTRICTS.length}개, 본당 ${parishes222.length}개, 전체 장소 ${allPlaces.length}개`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});