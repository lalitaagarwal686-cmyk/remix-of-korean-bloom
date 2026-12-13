-- Seed a useful, original starter curriculum so the Vocabulary and Grammar
-- screens are populated after this migration is applied.
-- Stable vocabulary IDs make this migration safe to re-run.
insert into public.vocabulary
  (id, hangul, romanization, english, hindi, level, part_of_speech, category, example_ko, example_en, example_hi)
values
  ('urinara-v001','안녕하세요','annyeonghaseyo','Hello','नमस्ते','beginner','expression','greetings','안녕하세요? 저는 민지예요.','Hello. I am Minji.','नमस्ते। मैं मिनजी हूँ।'),
  ('urinara-v002','감사합니다','gamsahamnida','Thank you','धन्यवाद','beginner','expression','greetings','도와주셔서 감사합니다.','Thank you for helping me.','मेरी मदद करने के लिए धन्यवाद।'),
  ('urinara-v003','네','ne','Yes','हाँ','beginner','adverb','basics','네, 알겠습니다.','Yes, I understand.','हाँ, मैं समझ गई।'),
  ('urinara-v004','아니요','aniyo','No','नहीं','beginner','adverb','basics','아니요, 괜찮아요.','No, it is okay.','नहीं, ठीक है।'),
  ('urinara-v005','사람','saram','Person','व्यक्ति / इंसान','beginner','noun','people','저 사람은 선생님이에요.','That person is a teacher.','वह व्यक्ति शिक्षक हैं।'),
  ('urinara-v006','친구','chingu','Friend','दोस्त','beginner','noun','people','친구와 영화를 봐요.','I watch a movie with a friend.','मैं दोस्त के साथ फ़िल्म देखती हूँ।'),
  ('urinara-v007','가족','gajok','Family','परिवार','beginner','noun','people','우리 가족은 네 명이에요.','There are four people in my family.','मेरे परिवार में चार लोग हैं।'),
  ('urinara-v008','학교','hakgyo','School','विद्यालय / स्कूल','beginner','noun','places','학교에 가요.','I go to school.','मैं स्कूल जाती हूँ।'),
  ('urinara-v009','집','jip','Home / house','घर','beginner','noun','places','집에서 한국어를 공부해요.','I study Korean at home.','मैं घर पर कोरियाई पढ़ती हूँ।'),
  ('urinara-v010','물','mul','Water','पानी','beginner','noun','food','물을 마셔요.','I drink water.','मैं पानी पीती हूँ।'),
  ('urinara-v011','밥','bap','Rice / meal','चावल / खाना','beginner','noun','food','아침에 밥을 먹어요.','I eat a meal in the morning.','मैं सुबह खाना खाती हूँ।'),
  ('urinara-v012','먹다','meokda','To eat','खाना','beginner','verb','daily life','저는 사과를 먹어요.','I eat an apple.','मैं सेब खाती हूँ।'),
  ('urinara-v013','마시다','masida','To drink','पीना','beginner','verb','daily life','물을 마셔요.','I drink water.','मैं पानी पीती हूँ।'),
  ('urinara-v014','가다','gada','To go','जाना','beginner','verb','movement','도서관에 가요.','I go to the library.','मैं पुस्तकालय जाती हूँ।'),
  ('urinara-v015','오다','oda','To come','आना','beginner','verb','movement','친구가 집에 와요.','My friend comes home.','मेरा दोस्त घर आता है।'),
  ('urinara-v016','보다','boda','To see / watch','देखना','beginner','verb','daily life','한국 드라마를 봐요.','I watch a Korean drama.','मैं कोरियाई ड्रामा देखती हूँ।'),
  ('urinara-v017','좋다','jota','To be good','अच्छा होना','beginner','adjective','feelings','오늘 날씨가 좋아요.','The weather is nice today.','आज मौसम अच्छा है।'),
  ('urinara-v018','크다','keuda','To be big','बड़ा होना','beginner','adjective','descriptions','우리 학교는 커요.','Our school is big.','हमारा स्कूल बड़ा है।'),
  ('urinara-v019','작다','jakda','To be small','छोटा होना','beginner','adjective','descriptions','이 가방은 작아요.','This bag is small.','यह बैग छोटा है।'),
  ('urinara-v020','오늘','oneul','Today','आज','beginner','noun','time','오늘은 월요일이에요.','Today is Monday.','आज सोमवार है।'),
  ('urinara-v021','내일','naeil','Tomorrow','कल (आने वाला)','beginner','noun','time','내일 친구를 만나요.','I will meet a friend tomorrow.','मैं कल दोस्त से मिलूँगी।'),
  ('urinara-v022','시간','sigan','Time','समय','topik_i','noun','time','시간이 없어요.','I do not have time.','मेरे पास समय नहीं है।'),
  ('urinara-v023','공부하다','gongbuhada','To study','पढ़ाई करना','beginner','verb','study','매일 한국어를 공부해요.','I study Korean every day.','मैं हर दिन कोरियाई पढ़ती हूँ।'),
  ('urinara-v024','준비하다','junbihada','To prepare','तैयारी करना','topik_i','verb','daily life','시험을 준비해요.','I prepare for the exam.','मैं परीक्षा की तैयारी करती हूँ।')
on conflict (id) do nothing;

-- Keep public dictionary/grammar reading available to both visitors and learners.
drop policy if exists "curriculum vocab readable by signed-in users" on public.vocabulary;
drop policy if exists "curriculum grammar readable by signed-in users" on public.grammar_topics;
drop policy if exists "Urinara public vocabulary curriculum" on public.vocabulary;
drop policy if exists "Urinara public grammar curriculum" on public.grammar_topics;
create policy "Urinara public vocabulary curriculum anon" on public.vocabulary
  for select to anon using (true);
create policy "Urinara public vocabulary curriculum authenticated" on public.vocabulary
  for select to authenticated using (true);
create policy "Urinara public grammar curriculum anon" on public.grammar_topics
  for select to anon using (true);
create policy "Urinara public grammar curriculum authenticated" on public.grammar_topics
  for select to authenticated using (true);

-- Grammar starter patterns. Insert by slug so existing custom lessons are preserved.
insert into public.grammar_topics
  (pattern, meaning, level, explanation_en, explanation_hi, example_ko, example_en, example_romanization, speech_level, slug, sort_order)
select v.pattern, v.meaning, v.level::public.korean_level, v.explanation_en, v.explanation_hi,
       v.example_ko, v.example_en, v.example_romanization, v.speech_level::public.speech_level,
       v.slug, v.sort_order
from (values
  ('N은/는','Topic particle','beginner','Marks the topic of a sentence. 은 follows a consonant; 는 follows a vowel.','यह वाक्य का विषय बताता है। व्यंजन के बाद 은 और स्वर के बाद 는 लगता है।','저는 학생이에요.','I am a student.','Jeoneun haksaeng-ieyo.','haeyoche','urinara-g001',1),
  ('N이/가','Subject particle','beginner','Marks the grammatical subject, often new or emphasized information.','यह कर्ता को चिह्नित करता है, खासकर नई या ज़ोर देकर बताई गई जानकारी में।','비가 와요.','It is raining.','Biga wayo.','haeyoche','urinara-g002',2),
  ('N을/를','Object particle','beginner','Marks the object of an action. 을 follows a consonant; 를 follows a vowel.','यह क्रिया के कर्म को बताता है। व्यंजन के बाद 을 और स्वर के बाद 를 लगता है।','책을 읽어요.','I read a book.','Chaeg-eul ilgeoyo.','haeyoche','urinara-g003',3),
  ('N이에요/예요','To be (polite)','beginner','A polite present-tense form meaning “am/is/are”. Use 이에요 after a consonant and 예요 after a vowel.','यह “हूँ/है/हैं” का विनम्र वर्तमान रूप है। व्यंजन के बाद 이에요 और स्वर के बाद 예요 लगता है।','저는 의사예요.','I am a doctor.','Jeoneun uisayeoyo.','haeyoche','urinara-g004',4),
  ('V-아요/어요','Present polite ending','beginner','Makes a verb or adjective polite in the present tense. The ending depends on the final vowel of the stem.','यह क्रिया या विशेषण को विनम्र वर्तमान काल में बदलता है। अंत का स्वर देखकर 아요/어요 चुनें।','한국어를 배워요.','I learn Korean.','Hangugeoreul baewoyo.','haeyoche','urinara-g005',5),
  ('N에 가다/오다','Go/come to a place','beginner','Use 에 with 가다 or 오다 to show the destination.','किसी जगह जाने या आने की दिशा बताने के लिए 가다/오다 के साथ 에 लगाएँ।','도서관에 가요.','I go to the library.','Doseogwane gayo.','haeyoche','urinara-g006',6),
  ('N에서','At / in (action location)','topik_i','Marks the place where an action happens.','यह उस स्थान को बताता है जहाँ कोई काम होता है।','카페에서 공부해요.','I study at a cafe.','Kapeeseo gongbuhaeyo.','haeyoche','urinara-g007',7),
  ('V-고 싶다','Want to do','topik_i','Attach 고 싶다 to a verb stem to express the speaker’s desire.','किसी काम की इच्छा बताने के लिए क्रिया के मूल रूप के साथ 고 싶다 लगाएँ।','한국에 가고 싶어요.','I want to go to Korea.','Hanguge gago sipeoyo.','haeyoche','urinara-g008',8),
  ('V-(으)세요','Please do','topik_i','A polite request or instruction. Use 으세요 after a consonant and 세요 after a vowel.','यह विनम्र अनुरोध या निर्देश है। व्यंजन के बाद 으세요 और स्वर के बाद 세요 लगता है।','여기에 앉으세요.','Please sit here.','Yeogie anjeuseyo.','haeyoche','urinara-g009',9),
  ('V-았/었어요','Past tense polite','topik_i','Expresses a completed action in the past.','यह बीते समय में पूरा हुआ काम बताता है।','어제 영화를 봤어요.','I watched a movie yesterday.','Eoje yeonghwareul bwasseoyo.','haeyoche','urinara-g010',10),
  ('V-(으)ㄹ 거예요','Future / intention','topik_i','Expresses a future plan or prediction.','यह भविष्य की योजना या अनुमान बताता है।','내일 공부할 거예요.','I will study tomorrow.','Naeil gongbuhal geoyeyo.','haeyoche','urinara-g011',11),
  ('V-아/어서','Because / and then','intermediate','Connects clauses to show a reason or a natural sequence.','यह दो वाक्यांश जोड़कर कारण या स्वाभाविक क्रम बताता है।','피곤해서 일찍 잤어요.','I was tired, so I slept early.','Pigonhaeseo iljjik jasseoyo.','haeyoche','urinara-g012',12)
) as v(pattern, meaning, level, explanation_en, explanation_hi, example_ko, example_en, example_romanization, speech_level, slug, sort_order)
where not exists (
  select 1 from public.grammar_topics g where g.slug = v.slug
);
