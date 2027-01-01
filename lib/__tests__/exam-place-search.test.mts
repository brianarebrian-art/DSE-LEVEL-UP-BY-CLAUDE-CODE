import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseAls, parseLandsd, mergePlaces, haversineKm, estimateMinutes, departureTimes, splitAddress } from '../examDay/placeSearch.ts'

test('ALS parse keeps district address coords', () => {
  const [p] = parseAls({ SuggestedAddress: [{ Address: { PremisesAddress: {
    ChiPremisesAddress: { BuildingName: '沙田循道衞理中學', ChiDistrict: { DcDistrict: '沙田區' }, ChiStreet: { StreetName: '沙田頭路', BuildingNoFrom: '29' }, ChiEstate: { EstateName: '新田圍邨' } },
    EngPremisesAddress: { BuildingName: 'SHA TIN METHODIST COLLEGE', EngDistrict: { DcDistrict: 'SHA TIN DISTRICT' } },
    GeospatialInformation: { Latitude: '22.37164', Longitude: '114.18652' },
  } } }] })
  assert.equal(p.districtZh, '沙田區')
  assert.match(p.addressZh, /沙田頭路/)
  assert.equal(p.lat, 22.37164)
})

test('LandsD parse and merge dedupe same name district', () => {
  const a = parseLandsd([{ nameZH: '沙田', nameEN: 'Sha Tin', districtZH: '沙田區', districtEN: 'Sha Tin District', addressZH: '', addressEN: '' }])
  assert.equal(mergePlaces(a, a).length, 1)
  assert.equal(parseLandsd(null).length, 0)
  assert.equal(parseAls({}).length, 0)
})

test('distance estimate and departure buffer 30', () => {
  const km = haversineKm({ lat: 22.37, lng: 114.18 }, { lat: 22.32, lng: 114.17 })
  assert.ok(km > 4 && km < 7)
  assert.ok(estimateMinutes(km, 'mtr') >= 10)
  assert.ok(estimateMinutes(km, 'bus') > estimateMinutes(km, 'mtr'))
  const exam = Date.parse('2027-04-08T08:30:00+08:00')
  const d = departureTimes(exam, 90, 30)
  assert.equal((d.latest.getTime() - d.suggested.getTime()) / 60000, 30)
})

test('same name different district both kept for student to tell apart', () => {
  const mk = (districtZh: string, addressZh: string) => ({
    nameZh: '循道衞理中學', nameEn: 'Methodist College', districtZh, districtEn: '',
    addressZh, addressEn: '', lat: 22.3, lng: 114.1, source: 'als' as const,
  })
  const merged = mergePlaces([mk('沙田區', '沙田頭路 29')], [mk('東區', '炮台山道')])
  assert.equal(merged.length, 2)
  assert.deepEqual(merged.map((p) => p.districtZh).sort(), ['東區', '沙田區'])
})

test('distance estimate does not underestimate known trips', () => {
  // 沙田站去九龍塘直線約 7.5 公里，港鐵實乘約 17 分鐘加等車；
  // 估算必須鬆過實乘，巴士塞車更要鬆。
  assert.ok(estimateMinutes(7.5, 'mtr') >= 24)
  assert.ok(estimateMinutes(7.5, 'bus') >= 55)
  assert.ok(estimateMinutes(1, 'self') >= 15)
})

test('boundary: walkable, cross-harbour, category labels', async () => {
  const { placeCategory } = await import('../examDay/placeSearch.ts')
  assert.equal(placeCategory('沙田循道衞理中學'), '學校')
  assert.equal(placeCategory('新田圍邨'), '屋苑／大廈')
  // 步行到 0.5 公里唔會出 0 分鐘；跨海 12 公里巴士估算要夠鬆
  assert.ok(estimateMinutes(0.5, 'self') >= 8)
  assert.ok(estimateMinutes(12, 'bus') >= 85)
})

test('long detail address splits, shared-facility name stays out of short address', () => {
  const long = '新界沙田秦石邨屋邨小學第一校舍地下、1 樓、3 樓及 4 樓，天台及高層天台與天主教郭得勝中學共用'
  const { short, detail } = splitAddress(long)
  assert.equal(short, '')
  assert.equal(detail, long)
  assert.deepEqual(splitAddress('新田圍邨，沙田頭路 29 號'), { short: '新田圍邨，沙田頭路 29 號', detail: '' })
})

test('merge keeps ALS short address and coords, landsd long address as detail only', () => {
  const als = parseAls({ SuggestedAddress: [{ Address: { PremisesAddress: {
    ChiPremisesAddress: { BuildingName: '沙田循道衞理中學', ChiDistrict: { DcDistrict: '沙田區' }, ChiStreet: { StreetName: '沙田頭路', BuildingNoFrom: '29' }, ChiEstate: { EstateName: '新田圍邨' } },
    EngPremisesAddress: { BuildingName: 'SHA TIN METHODIST COLLEGE', EngDistrict: { DcDistrict: 'SHA TIN DISTRICT' } },
    GeospatialInformation: { Latitude: '22.37164', Longitude: '114.18652' },
  } } }] })
  const landsd = parseLandsd([{ nameZH: '沙田循道衞理中學', nameEN: 'SHA TIN METHODIST COLLEGE', districtZH: '沙田區', districtEN: 'SHA TIN DISTRICT',
    addressZH: '新界沙田秦石邨屋邨小學第一校舍地下、1 樓、3 樓及 4 樓，天台及高層天台與天主教郭得勝中學共用', addressEN: '' }])
  const [p] = mergePlaces(als, landsd)
  assert.match(p.addressZh, /沙田頭路 29/)
  assert.doesNotMatch(p.addressZh, /郭得勝|共用|校舍/)
  assert.match(p.detailZh ?? '', /郭得勝中學共用/)
  assert.equal(p.lat, 22.37164)
})
