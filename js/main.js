//news feed 動的にコンテンツ表示
const newsFeed = document.getElementById("news-feed");

// ★ 画像URLを安全に取り出す小関数
function getFeaturedImageUrl(p) {
  const media = p._embedded?.['wp:featuredmedia']?.[0];
  // medium_large → なければ元サイズ
  return media?.media_details?.sizes?.medium_large?.source_url
      ?? media?.source_url
      ?? null;
}

function createPostElement(post) {
  // タイトルの要素
  let title = document.createElement("h2");
  title.textContent = "POST";

  // 親
  let containerDiv = document.createElement("div"); // ←typo修正: conteiner -> container
  containerDiv.classList.add("post-container");

  //左側の要素
  let postLeft = document.createElement("div");
  postLeft.classList.add("post-left");

  //右側の要素
  let postRight = document.createElement("div");
  postRight.classList.add("post-right");

  // 中身
  let postContent = document.createElement("div");
  postContent.classList.add("post-content",);

  let postTitle = document.createElement("h3");
  let postLink  = document.createElement("a");
  let postDate  = document.createElement("p");

  postTitle.textContent = post.title?.rendered ?? post.title ?? "(タイトルなし)";
  postLink.href = post.link;
  postLink.textContent = post.title?.rendered ?? post.title ?? "(タイトルなし)";
  postLink.target = "_blank";
  postLink.rel = "noopener noreferrer";

  try {
    postDate.textContent = new Date(post.date).toLocaleString('ja-JP');
  } catch (e) {
    postDate.textContent = String(post.date);
  }

  // ★ ここで画像を作る
  const imageUrl = getFeaturedImageUrl(post);
  if (imageUrl) {
    const postImg = document.createElement("img");
    postImg.src = imageUrl;
    postImg.alt = post.title?.rendered ?? "";
    postImg.loading = "lazy";
    postImg.decoding = "async";
    postImg.style.maxWidth = "240px";
    postImg.style.height = "auto";
    postLeft.appendChild(postImg);
  }

  // CSS
  title.classList.add("post-title");
  title.style.color = "blue";
  title.style.fontSize = "20px";
  title.style.fontWeight = "bold";
  title.style.marginBottom = "10px";
  postDate.style.fontSize  = "12px";

  // DOMツリー
  postContent.appendChild(postLeft);
  postContent.appendChild(postRight);
  postRight.appendChild(postTitle);
  postRight.appendChild(postLink);
  postRight.appendChild(postDate);
  containerDiv.appendChild(postContent);
  newsFeed.appendChild(containerDiv);

  return containerDiv;
}

// 初期表示3件
const VISIBLE_COUNT = 3;
let nextIndex = 0;
let allPosts = [];

// 記事を取得して初期表示
async function initPosts() {
  try {
    const response = await fetch("https://sapjp.net/wp-json/wp/v2/posts?_embed&per_page=10", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    // ★ ここで薄めない（_embeddedを捨てない）
    allPosts = Array.isArray(data) ? data : [];

    // 新しい順に
    allPosts.sort((a, b) => new Date(b.date) - new Date(a.date));

    // 初期表示とローテーション
    nextIndex = VISIBLE_COUNT;
    renderInitial();
    setInterval(rotateOnce, 3000);
  } catch (error) {
    console.error("記事取得に失敗しました:", error);
  }
}

function renderInitial() {
  newsFeed.innerHTML = "";
  const postsToRender = allPosts.slice(0, VISIBLE_COUNT);
  postsToRender.forEach(p => createPostElement(p));
}

function rotateOnce() {
  if (!allPosts.length || allPosts.length <= VISIBLE_COUNT) return;
  const first = newsFeed.firstElementChild;
  if (!first) return;

  first.classList.add('slide-up');
  setTimeout(() => {
    first.remove();
    const post = allPosts[nextIndex % allPosts.length];
    const el = createPostElement(post);
    el.classList.add('slide-in');
    requestAnimationFrame(() => el.classList.remove('slide-in'));
    nextIndex = (nextIndex + 1) % allPosts.length;
  }, 600);
}

document.addEventListener('DOMContentLoaded', initPosts);
