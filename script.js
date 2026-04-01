const API_KEY = "yqGkf5Y0MKcK5fuERS7A7u9jzY72cs5yX8uL1gzj";
let currentData = null;
let isSpeaking = false;

document.addEventListener('DOMContentLoaded', () => {
  createStars();

  const today = new Date().toISOString().split('T')[0];
  document.getElementById('dateInput').max = today;
  
  fetchAPOD();
});

function createStars() {
  const container = document.getElementById('stars-container');
  if(!container) return;
  for(let i=0; i<150; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = Math.random() * 100 + 'vw';
    star.style.top = Math.random() * 100 + 'vh';
    star.style.animationDelay = (Math.random() * 5) + 's';
    star.style.animationDuration = (3 + Math.random() * 4) + 's';
    const size = Math.random() * 3 + 1;
    star.style.width = size + 'px';
    star.style.height = size + 'px';
    container.appendChild(star);
  }
}

async function fetchAPOD(dateStr = null) {
  const dateStrParam = dateStr ? `&date=${dateStr}` : '';
  const url = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}${dateStrParam}`;

  showLoader();

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Network response was not ok');
    
    const data = await res.json();
    currentData = data;
    renderData(data);
  } catch (error) {
    console.error("Error fetching APOD:", error);
    showError();
  }
}

function handleDateFetch() {
  const dateInput = document.getElementById('dateInput').value;
  if (!dateInput) {
    alert("Please select a date first.");
    return;
  }
  fetchAPOD(dateInput);
}

function renderData(data) {
  hideLoader();
  
  const card = document.getElementById('result');
  const titleEl = document.getElementById('title');
  const dateEl = document.getElementById('date');
  const authorEl = document.getElementById('author');
  const mediaContainer = document.getElementById('media-container');
  const descEl = document.getElementById('desc');
  
  if (isSpeaking) toggleSpeech();

  card.classList.add('visible');
  
  titleEl.innerText = data.title || "Unknown Stellar Phenomenon";
  dateEl.innerText = data.date ? formatDate(data.date) : "N/A";
  authorEl.innerText = data.copyright || "NASA Public Domain";
  

  mediaContainer.innerHTML = '';
  if (data.media_type === 'video') {
    const iframe = document.createElement('iframe');
    iframe.id = 'video-frame';
    iframe.src = data.url;
    iframe.allowFullscreen = true;
    mediaContainer.appendChild(iframe);
  } else {
    const img = document.createElement('img');
    img.id = 'image';
    img.src = data.url;
    img.alt = data.title;
    mediaContainer.appendChild(img);
  }

  const explanation = data.explanation || "No cosmic description available for this date.";
  descEl.innerText = explanation;
  

  descEl.classList.add('collapsed');
  document.getElementById('readBtn').innerText = "Read More";

  generateKeywords(explanation);
}

function showLoader() {
  document.getElementById('result').classList.remove('visible');
  document.getElementById('loader').style.display = 'flex';
  document.getElementById('error-msg').style.display = 'none';
  

  const mediaContainer = document.getElementById('media-container');
  if (mediaContainer) mediaContainer.innerHTML = '';
}

function hideLoader() {
  document.getElementById('loader').style.display = 'none';
  document.getElementById('result').style.display = 'block'; 
}

function showError() {
  hideLoader();
  document.getElementById('result').classList.remove('visible');
  document.getElementById('error-msg').style.display = 'block';
}

function toggleRead() {
  const desc = document.getElementById('desc');
  const btn = document.getElementById('readBtn');

  if (desc.classList.contains('collapsed')) {
    desc.classList.remove('collapsed');
    desc.style.maxHeight = desc.scrollHeight + "px";
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"></polyline></svg> Read Less`;
  } else {
    desc.classList.add('collapsed');
    desc.style.maxHeight = "120px";
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg> Read More`;
  }
}

function toggleSpeech() {
  const btn = document.getElementById('speechBtn');
  
  if (!currentData || !currentData.explanation) return;

  if (isSpeaking) {
    speechSynthesis.cancel();
    isSpeaking = false;
    btn.innerHTML = `🔊 Listen`;
    btn.classList.remove('active');
  } else {

    speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(currentData.explanation);
    

    const voices = speechSynthesis.getVoices();
    const premiumVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Samantha') || v.name.includes('Google') || v.name.includes('Siri')));
    if (premiumVoice) speech.voice = premiumVoice;

    speech.onend = () => {
      isSpeaking = false;
      btn.innerHTML = `🔊 Listen`;
      btn.classList.remove('active');
    };

    speechSynthesis.speak(speech);
    isSpeaking = true;
    btn.innerHTML = `🔇 Stop Listening`;
    btn.classList.add('active');
  }
}

function openHD() {
  if (currentData && currentData.hdurl) {
    window.open(currentData.hdurl, '_blank');
  } else if (currentData && currentData.url) {
    window.open(currentData.url, '_blank');
  } else {
    alert("HD version not available.");
  }
}

function openWiki() {
  if (currentData && currentData.title) {
    const query = encodeURIComponent(currentData.title);
    window.open(`https://en.wikipedia.org/wiki/Special:Search?search=${query}`, '_blank');
  }
}

function generateKeywords(text) {
  if (!text || typeof text !== "string") return;


  const stopWords = new Set(["about","above","after","again","against","all","am","an","and","any","are","aren't","as","at","be","because","been","before","being","below","between","both","but","by","can't","cannot","could","couldn't","did","didn't","do","does","doesn't","doing","don't","down","during","each","few","for","from","further","had","hadn't","has","hasn't","have","haven't","having","he","he'd","he'll","he's","her","here","here's","hers","herself","him","himself","his","how","how's","i","i'd","i'll","i'm","i've","if","in","into","is","isn't","it","it's","its","itself","let's","me","more","most","mustn't","my","myself","no","nor","not","of","off","on","once","only","or","other","ought","our","ours","ourselves","out","over","own","same","shan't","she","she'd","she'll","she's","should","shouldn't","so","some","such","than","that","that's","the","their","theirs","them","themselves","then","there","there's","these","they","they'd","they'll","they're","they've","this","those","through","to","too","under","until","up","very","was","wasn't","we","we'd","we'll","we're","we've","were","weren't","what","what's","when","when's","where","where's","which","while","who","who's","whom","why","why's","with","won't","would","wouldn't","you","you'd","you'll","you're","you've","your","yours","yourself","yourselves", "which", "there", "their", "often", "about", "these", "image", "picture"]);

  const words = text.split(/[\s,.-]+/);
  const freq = {};

  words.forEach(w => {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    if (w.length > 4 && !stopWords.has(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  });

  const sorted = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 6);

  const list = document.getElementById('keywords');
  list.innerHTML = "";

  if(sorted.length === 0) {
    list.innerHTML = "<li>Universe</li><li>Space</li>";
    return;
  }

  sorted.forEach(k => {
    const li = document.createElement('li');
    li.innerText = "#" + k.charAt(0).toUpperCase() + k.slice(1);
    list.appendChild(li);
  });
}

function formatDate(dateStr) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString(undefined, options);
}
