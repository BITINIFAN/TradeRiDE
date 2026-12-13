# TradeRiDE dashboard को Netlify पर डालना (Netlify Drop)

Netlify Drop मुफ़्त है। आप एक folder खींचकर (drag) छोड़ते हैं और आपका dashboard
internet पर अपने link के साथ खुलने लगता है, जैसे `https://traderide-dashboard.netlify.app`।

## कौन सा folder डालना है
`C:\E-Data\Brand using AI\netlify-dashboard\`

इस folder में सिर्फ़ `index.html` है, जो आपका dashboard है। इसमें **कोई key, password या आपका
private URL नहीं है।** Dashboard अपना data सिर्फ़ आपके Google Apps Script link से लेता है।
Supabase की key browser में कभी नहीं जाती।

## पहली बार (लगभग 5 मिनट)
1. Chrome में **app.netlify.com/drop** खोलिए।
2. Netlify account बनाइए या Google से login कीजिए। ये काम आप ख़ुद करेंगे।
   - बिना account के डाली गई site 1 घंटे बाद हट जाती है, इसलिए login ज़रूरी है।
3. File Explorer में `C:\E-Data\Brand using AI\` खोलिए।
4. **`netlify-dashboard` folder** को उठाकर Netlify page के बीच वाले घेरे ("Drag and drop your
   project folder here") में छोड़ दीजिए।
5. कुछ सेकंड में site बन जाएगी और एक अजीब सा नाम मिलेगा, जैसे `jolly-cat-123.netlify.app`।
6. नाम बदलने के लिए:
   - **Site configuration** (या "Project configuration") → **Change site name** पर जाइए।
   - `traderide-dashboard` लिखिए और Save कीजिए।
   - अगर ये नाम पहले से लिया हुआ हो, तो `traderide-ksrana` जैसा कोई और नाम रखिए।
7. नया link खोलिए, जैसे `https://traderide-dashboard.netlify.app`।
8. ऊपर **Connect** दबाइए और अपना Apps Script `/exec?key=…` वाला link paste कीजिए।
   - **"Remember on this device"** पर सही का निशान सिर्फ़ अपने phone या PC पर लगाइए।
   - किसी और के phone पर ये निशान मत लगाइए।

## बाद में dashboard update करना
1. मैं नया `index.html` उसी `netlify-dashboard` folder में रख दूँगा।
2. Netlify में अपनी site खोलिए, फिर **Deploys** tab में जाइए।
3. नीचे जहाँ लिखा हो "Drag and drop your project folder here", वहाँ वही folder फिर से छोड़ दीजिए।
4. Link वही रहेगा, बस नया design आ जाएगा।

## Safety
- Netlify link कोई भी खोल सकता है, लेकिन बिना आपके private Apps Script link के उसमें
  **कोई data नहीं दिखेगा।** उसमें बस खाली dashboard और "Connect" बटन होगा।
- अपना private `/exec?key=…` link किसी को मत भेजिए।
  - अगर गलती से चला जाए, तो Sheet के menu में **🔑 Rotate API key** दबा दीजिए।
  - इससे पुराना link बेकार हो जाएगा।
- दूसरों को नतीजे दिखाने हों, तो **public key** वाला `view=public` link इस्तेमाल कीजिए। उसमें
  सिर्फ़ System (paper) के नतीजे हैं: My Trades, qty या capital उसमें नहीं हैं।
- ऊपर दाईं तरफ़ **"☁️ Cloud synced: hh:mm"** दिखेगा।
  - इसका मतलब आपका data उस समय तक Supabase में सुरक्षित पहुँच चुका है।
  - अगर ये पीला दिखे, तो Supabase ने आख़िरी बार जवाब नहीं दिया। Data Sheet में है और अगले
    scan में अपने-आप फिर से भेजा जाएगा।
