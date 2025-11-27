
import { KnowledgeItem, AnalyticsData, CallSession } from './types';

export const INITIAL_KNOWLEDGE_BASE: KnowledgeItem[] = [
  {
    id: '1',
    category: 'Academic',
    question_tr: 'Ders kaydı ne zaman başlıyor?',
    answer_tr: 'Bahar dönemi ders kayıtları 15 Şubat - 20 Şubat tarihleri arasında yapılacaktır. Geç kayıtlar için 25 Şubat son gündür.',
    question_en: 'When does course registration start?',
    answer_en: 'Spring semester course registration will be held between February 15th and February 20th. The deadline for late registration is February 25th.'
  },
  {
    id: '2',
    category: 'Library',
    question_tr: 'Kütüphane çalışma saatleri nedir?',
    answer_tr: 'Merkez Kütüphanesi hafta içi 08:30 - 23:00, hafta sonu 10:00 - 18:00 saatleri arasında hizmet vermektedir. Sınav dönemlerinde 7/24 açıktır.',
    question_en: 'What are the library opening hours?',
    answer_en: 'The Central Library is open from 08:30 to 23:00 on weekdays and 10:00 to 18:00 on weekends. It is open 24/7 during exam periods.'
  },
  {
    id: '3',
    category: 'Finance',
    question_tr: 'Harç ücretimi nasıl ödeyebilirim?',
    answer_tr: 'Harç ödemelerini Ziraat Bankası ATMlerinden öğrenci numaranızla veya OBS (Öğrenci Bilgi Sistemi) üzerinden kredi kartı ile yapabilirsiniz.',
    question_en: 'How can I pay my tuition fee?',
    answer_en: 'You can pay tuition fees via Ziraat Bank ATMs using your student ID or by credit card through the OBS (Student Information System).'
  },
  {
    id: '4',
    category: 'Campus Services',
    question_tr: 'Kampüs kartımı kaybettim, ne yapmalıyım?',
    answer_tr: 'Kayıp kart başvurusu için Öğrenci İşleri web sitesindeki formu doldurmanız ve kart merkezine 50 TL yenileme ücreti ödemeniz gerekmektedir.',
    question_en: 'I lost my campus card, what should I do?',
    answer_en: 'For lost card applications, fill out the form on the Student Affairs website and pay a 50 TL renewal fee to the card center.'
  },
  {
    id: '5',
    category: 'IT Support',
    question_tr: 'Wifi şifremi unuttum.',
    answer_tr: 'Wifi (Eduroam) şifrenizi sıfırlamak için it.university.edu.tr adresine gidin veya Bilgi İşlem Daire Başkanlığını arayın.',
    question_en: 'I forgot my Wifi password.',
    answer_en: 'To reset your Wifi (Eduroam) password, visit it.university.edu.tr or call the IT Department.'
  },
  {
    id: '6',
    category: 'Academic',
    question_tr: 'Transkript belgesi nasıl alabilirim?',
    answer_tr: 'Resmi transkript belgesini e-Devlet üzerinden ücretsiz alabilir veya Öğrenci İşleri ofisinden talep edebilirsiniz. Islak imzalı belgeler 2 iş günü içinde hazırlanır.',
    question_en: 'How can I get my transcript?',
    answer_en: 'You can get an official transcript via e-Government (e-Devlet) for free or request it from the Registrar\'s Office. Wet-signed documents are prepared within 2 business days.'
  },
  {
    id: '7',
    category: 'Erasmus',
    question_tr: 'Erasmus başvuruları ne zaman?',
    answer_tr: 'Erasmus+ değişim programı başvuruları genellikle her yıl Şubat ve Mart aylarında alınır. Başvuru için en az 2.50 GNO gereklidir.',
    question_en: 'When are Erasmus applications?',
    answer_en: 'Erasmus+ exchange program applications are usually received in February and March every year. A minimum GPA of 2.50 is required to apply.'
  },
  {
    id: '8',
    category: 'Graduation',
    question_tr: 'Mezuniyet için gerekli kredi sayısı kaçtır?',
    answer_tr: 'Lisans programlarından mezun olmak için toplam 240 AKTS kredisini tamamlamanız ve GNO\'nuzun en az 2.00 olması gerekmektedir.',
    question_en: 'How many credits are required for graduation?',
    answer_en: 'To graduate from undergraduate programs, you must complete a total of 240 ECTS credits and have a minimum GPA of 2.00.'
  },
  {
    id: '9',
    category: 'Dormitory',
    question_tr: 'Yurt başvurusu yapabilir miyim?',
    answer_tr: 'Yurt başvuruları her dönem başında SKS (Sağlık Kültür Spor) Daire Başkanlığı web sitesi üzerinden yapılır. Kontenjanlar sınırlıdır.',
    question_en: 'Can I apply for a dormitory?',
    answer_en: 'Dormitory applications are made via the SKS Department website at the beginning of each semester. Quotas are limited.'
  },
  {
    id: '10',
    category: 'Transportation',
    question_tr: 'Kampüs ring saatleri nelerdir?',
    answer_tr: 'Kampüs içi ring servisleri hafta içi 07:45 ile 23:00 arasında her 15 dakikada bir kalkmaktadır. Hafta sonu servis yoktur.',
    question_en: 'What are the campus shuttle hours?',
    answer_en: 'On-campus shuttle services depart every 15 minutes between 07:45 and 23:00 on weekdays. There is no service on weekends.'
  },
  {
    id: '11',
    category: 'Health',
    question_tr: 'Psikolojik danışmanlık hizmeti var mı?',
    answer_tr: 'Evet, Mediko-Sosyal Merkezi bünyesinde ücretsiz psikolojik danışmanlık hizmeti verilmektedir. Randevu almanız gerekmektedir.',
    question_en: 'Is there psychological counseling service?',
    answer_en: 'Yes, free psychological counseling services are provided within the Medico-Social Center. You need to make an appointment.'
  },
  {
    id: '12',
    category: 'Dining',
    question_tr: 'Yemekhane menüsünü nereden görebilirim?',
    answer_tr: 'Günlük ve aylık yemek menülerine üniversite mobil uygulamasından veya kafeterya girişindeki ekranlardan ulaşabilirsiniz.',
    question_en: 'Where can I see the dining hall menu?',
    answer_en: 'You can access daily and monthly menus via the university mobile app or the screens at the cafeteria entrance.'
  }
];

export const MOCK_ANALYTICS: AnalyticsData = {
  totalCalls: 1245,
  avgDuration: 185, // seconds
  resolutionRate: 88.5,
  avgSentiment: 78,
  topTopics: [
    { name: 'Registration', count: 450 },
    { name: 'Tuition', count: 320 },
    { name: 'Library', count: 150 },
    { name: 'IT Support', count: 120 },
    { name: 'Dormitory', count: 90 },
  ],
  transferStats: [
    { reason: 'complexity', count: 45 },
    { reason: 'user_request', count: 30 },
    { reason: 'sentiment', count: 15 },
    { reason: 'knowledge_gap', count: 10 }
  ]
};

export const INITIAL_LOGS: CallSession[] = [
  {
    id: 'call_001',
    customerName: 'Simulated Student',
    startTime: Date.now() - 3600000,
    duration: 120,
    language: 'tr',
    status: 'completed',
    sentimentScore: 85,
    topics: ['Registration'],
    messages: [],
    summary: 'Student asked about registration dates and was satisfied with the answer.'
  },
  {
    id: 'call_002',
    customerName: 'Simulated Student',
    startTime: Date.now() - 7200000,
    duration: 340,
    language: 'en',
    status: 'forwarded',
    sentimentScore: 40,
    topics: ['Tuition', 'Dispute'],
    transferReason: 'sentiment',
    messages: [],
    summary: 'User was frustrated about a tuition fee error and requested an agent.'
  }
];
