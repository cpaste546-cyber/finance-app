import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Share, Linking, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

export default function App() {
  const [scr, setScr] = useState('HOME');
  const [url, setUrl] = useState('');
  const [asset, setAsset] = useState('10,00,000');
  const [loan, setLoan] = useState('2,00,000');
  const [irr, setIrr] = useState('10.5');
  const [tenure, setTenure] = useState('60');
  const [isM, setIsM] = useState(true);
  const [chart, setChart] = useState(false);

  const fmt = (t) => { const n = t.replace(/[^0-9]/g, ''); return n ? parseInt(n, 10).toLocaleString('en-IN') : ''; };
  const num = (v) => parseFloat((v || '').replace(/,/g, '')) || 0;
  const inr = (n) => Math.round(n).toLocaleString('en-IN');

  const P = num(loan), A = num(asset), rate = parseFloat(irr) || 0, rawT = parseFloat(tenure) || 0;
  const m = isM ? rawT : rawT * 12, r = rate / 12 / 100;
  const emi = (P > 0 && m > 0) ? (r === 0 ? P / m : (P * r * Math.pow(1 + r, m)) / (Math.pow(1 + r, m) - 1)) : 0;
  const totPay = emi * m, totInt = totPay > P ? totPay - P : 0;
  const ltv = (A > 0 && P > 0) ? ((P / A) * 100).toFixed(1) : '0';
  const down = A > P ? A - P : 0;

  let rows = [];
  if (chart && P > 0 && m > 0 && m <= 360) {
    let b = P;
    for (let i = 1; i <= m; i++) {
      const im = b * r, pm = emi - im; b = Math.max(0, b - pm);
      rows.push({ i, pm, im, b });
    }
  }

  const share = () => Share.share({ message: `📊 *Loan Quote*\nAsset: ₹${asset}\nLoan: ₹${loan} (LTV: ${ltv}%)\nDown: ₹${inr(down)}\nIRR: ${irr}% | Tenure: ${m}M\n✅ *EMI: ₹${inr(emi)}*` });
  const openW = (u) => { setUrl(u); setScr('WEB'); };

  if (scr === 'WEB') {
    return (
      <SafeAreaView style={s.bg}>
        <WebView source={{ uri: url }} style={{ flex: 1 }} javaScriptEnabled domStorageEnabled allowFileAccess onFileDownload={({ nativeEvent }) => Linking.openURL(nativeEvent.downloadUrl)} startInLoadingState renderLoading={() => <ActivityIndicator size="large" color="#D97706" style={{ marginTop: 40 }} />} />
        <TouchableOpacity style={[s.bk, { margin: 10, marginTop: 6 }]} onPress={() => setScr('AADHAAR')}><Text style={s.wb}>← Back to Aaadhar Menu</Text></TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (scr === 'AADHAAR') {
    const links = [
      ['1. Check Updated Mobile Number', 'https://myaadhaar.uidai.gov.in/check-aadhaar-validity/en'],
      ['2. Download Aadhar Card', 'https://myaadhaar.uidai.gov.in/genricDownloadAadhaar/en'],
      ['3. Check Aadhar Linked Bank Account', 'https://tathya.uidai.gov.in/access/login?role=resident'],
      ['4. Verify Email / Mobile Number', 'https://uidai.gov.in'],
    ];
    return (
      <SafeAreaView style={s.bg}>
        <ScrollView contentContainerStyle={s.pad}>
          <View style={[s.hd, { backgroundColor: '#D97706' }]}><Text style={s.ht}>🪪 Aaadhar Card Services</Text></View>
          {links.map(([title, link], idx) => (
            <TouchableOpacity key={idx} style={[s.mc, { borderLeftColor: '#D97706' }]} onPress={() => openW(link)}>
              <Text style={[s.mt, { color: '#B45309', flex: 1 }]}>{title}</Text>
              <Text style={[s.ar, { color: '#D97706' }]}>➔</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={s.bk} onPress={() => setScr('HOME')}><Text style={s.wb}>← Back to Home</Text></TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (scr === 'HOME') {
    return (
      <SafeAreaView style={s.bg}>
        <ScrollView contentContainerStyle={s.pad}>
          <View style={s.hd}><Text style={s.ht}>Finance & Land Tools</Text></View>
          <TouchableOpacity style={s.mc} onPress={() => setScr('EMI')}>
            <View style={{ flex: 1 }}><Text style={s.mt}>🧮 EMI Calculator</Text><Text style={s.ms}>Asset, Loan, IRR व मासिक EMI</Text></View><Text style={s.ar}>➔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.mc, { borderLeftColor: '#059669' }]} onPress={() => Linking.openURL('https://apnakhata.rajasthan.gov.in/')}>
            <View style={{ flex: 1 }}><Text style={[s.mt, { color: '#059669' }]}>🌾 Apna Khata Rajasthan</Text><Text style={s.ms}>सीधे Chrome में जमाबंदी नकल व PDF डाउनलोड करें</Text></View><Text style={[s.ar, { color: '#059669' }]}>↗</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.mc, { borderLeftColor: '#D97706' }]} onPress={() => setScr('AADHAAR')}>
            <View style={{ flex: 1 }}><Text style={[s.mt, { color: '#D97706' }]}>🪪 Aaadhar Card</Text><Text style={s.ms}>Mobile Check, Download व Bank Link Status</Text></View><Text style={[s.ar, { color: '#D97706' }]}>➔</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.bg}>
      <ScrollView contentContainerStyle={s.pad}>
        <View style={s.hd}><Text style={s.ht}>EMI Calculator</Text></View>
        <View style={s.cd}>
          <Text style={s.lb}>1. Asset Value (₹)</Text><TextInput style={s.ip} keyboardType="numeric" value={asset} onChangeText={(t) => setAsset(fmt(t))} />
          <Text style={s.lb}>2. Loan Amount (₹)</Text><TextInput style={s.ip} keyboardType="numeric" value={loan} onChangeText={(t) => setLoan(fmt(t))} />
          <Text style={s.lb}>3. IRR (% वार्षिक)</Text><TextInput style={s.ip} keyboardType="decimal-pad" value={irr} onChangeText={setIrr} />
          <View style={s.rb}><Text style={s.lb}>4. Tenure</Text>
            <View style={s.tb}>
              <TouchableOpacity style={[s.tg, isM && s.to]} onPress={() => setIsM(true)}><Text style={isM ? s.wt : s.bt}>Months</Text></TouchableOpacity>
              <TouchableOpacity style={[s.tg, !isM && s.to]} onPress={() => setIsM(false)}><Text style={!isM ? s.wt : s.bt}>Years</Text></TouchableOpacity>
            </View>
          </View>
          <TextInput style={s.ip} keyboardType="numeric" value={tenure} onChangeText={setTenure} />
        </View>
        <View style={s.rs}>
          <Text style={s.rl}>मासिक EMI</Text><Text style={s.et}>₹ {inr(emi)}</Text><Text style={s.st}>{irr || 0}% IRR पर {m} महीनों के लिए</Text>
          <View style={s.ln} />
          <View style={s.rb}><Text style={s.st}>LTV:</Text><Text style={s.wb}>{ltv}%</Text></View>
          <View style={s.rb}><Text style={s.st}>Down Payment:</Text><Text style={s.wb}>₹ {inr(down)}</Text></View>
          <View style={s.rb}><Text style={s.st}>कुल ब्याज:</Text><Text style={s.wb}>₹ {inr(totInt)}</Text></View>
          <View style={s.rb}><Text style={s.st}>कुल भुगतान:</Text><Text style={s.wb}>₹ {inr(totPay)}</Text></View>
          <View style={s.br}>
            <TouchableOpacity style={s.gb} onPress={share}><Text style={s.wb}>📤 Share</Text></TouchableOpacity>
            <TouchableOpacity style={s.bb} onPress={() => setChart(!chart)}><Text style={s.wb}>{chart ? 'Hide ▲' : '📅 Chart ▼'}</Text></TouchableOpacity>
          </View>
        </View>
        {chart && rows.map((x) => (<View key={x.i} style={s.tr}><Text style={s.td}>माह {x.i}</Text><Text style={s.td}>मूल: ₹{inr(x.pm)}</Text><Text style={s.td}>ब्याज: ₹{inr(x.im)}</Text><Text style={s.td}>शेष: ₹{inr(x.b)}</Text></View>))}
        <TouchableOpacity style={s.bk} onPress={() => setScr('HOME')}><Text style={s.wb}>← Back to Home</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#F3F4F6' }, pad: { padding: 16, paddingBottom: 32 },
  hd: { backgroundColor: '#1E3A8A', padding: 16, borderRadius: 12, marginBottom: 14 }, ht: { color: '#FFF', fontSize: 19, fontWeight: 'bold', textAlign: 'center' },
  mc: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2, borderLeftWidth: 5, borderLeftColor: '#1E3A8A' },
  mt: { fontSize: 15, fontWeight: 'bold', color: '#1E3A8A' }, ms: { fontSize: 12, color: '#6B7280', marginTop: 3 }, ar: { fontSize: 18, color: '#1E3A8A', fontWeight: 'bold' },
  cd: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 12 }, lb: { fontSize: 13, fontWeight: 'bold', color: '#1F2937', marginTop: 8, marginBottom: 4 },
  ip: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 10, fontSize: 16, fontWeight: 'bold', backgroundColor: '#F9FAFB' },
  rb: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 3 },
  tb: { flexDirection: 'row', backgroundColor: '#E5E7EB', borderRadius: 6, padding: 2 }, tg: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 }, to: { backgroundColor: '#1E3A8A' },
  wt: { color: '#FFF', fontWeight: 'bold', fontSize: 12 }, bt: { color: '#374151', fontWeight: 'bold', fontSize: 12 },
  rs: { backgroundColor: '#1E3A8A', padding: 16, borderRadius: 12 }, rl: { color: '#93C5FD', textAlign: 'center', fontWeight: 'bold' },
  et: { color: '#FFF', fontSize: 30, fontWeight: 'bold', textAlign: 'center', marginVertical: 4 }, st: { color: '#DBEAFE', textAlign: 'center', fontSize: 13 }, wb: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  ln: { height: 1, backgroundColor: '#3B82F6', marginVertical: 10 }, br: { flexDirection: 'row', gap: 10, marginTop: 12 },
  gb: { flex: 1, backgroundColor: '#10B981', padding: 11, borderRadius: 8, alignItems: 'center' }, bb: { flex: 1, backgroundColor: '#2563EB', padding: 11, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#60A5FA' },
  tr: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#FFF', padding: 8, borderBottomWidth: 1, borderColor: '#E5E7EB' }, td: { fontSize: 11, color: '#1F2937' },
  bk: { backgroundColor: '#374151', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 18 },
});
