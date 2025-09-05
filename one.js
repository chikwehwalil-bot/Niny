document.addEventListener('DOMContentLoaded', () => {
  window.users = {"AdminNiny": { password:"1234", bio:"", followers:[], following:[], likedVideos:[], isAdmin:true, blocked:false, profilePic:"https://i.imgur.com/DPxZ2V6.png" }};
  window.currentUser = null;
  window.videos = [];
  const bannedWords = ["porn","xxx","sex","nsfw","nude","18+","boobs","dick","pussy","cum"];

  function signup() {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value.trim();
    const err = document.getElementById('auth-error'); err.textContent='';
    if(!username||!password||!email){ err.textContent='Enter username, password, and email'; return;}
    if(users[username]){ err.textContent='Username exists'; return;}
    const code = Math.floor(1000 + Math.random()*9000);
    alert(`Verification code sent to your email/phone: ${code}`);
    const userCode = prompt('Enter the verification code:');
    if(userCode != code){ err.textContent='Incorrect verification code'; return;}
    users[username] = { password,email,phone,bio:'', followers:[], following:[], likedVideos:[], isAdmin:false, blocked:false, profilePic:'https://i.imgur.com/DPxZ2V6.png' };
    currentUser=username; showProfile(); renderUsers(); renderFeed(); setupFeedAutoplay();
  }

  function login(){
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const err = document.getElementById('auth-error'); err.textContent='';
    if(!users[username]||users[username].password!==password){ err.textContent='Invalid login'; return;}
    if(users[username].blocked){ err.textContent='You are blocked!'; return;}
    currentUser=username; showProfile(); renderUsers(); renderFeed(); setupFeedAutoplay();
  }

  function logout(){
    currentUser=null;
    ['profile-card','upload-card','feed-card','users-list','admin-panel'].forEach(id=>document.getElementById(id).style.display='none');
    document.getElementById('auth-card').style.display='block';
  }

  function showProfile(){
    ['profile-card','upload-card','feed-card','users-list'].forEach(id=>document.getElementById(id).style.display='block');
    document.getElementById('auth-card').style.display='none';
    updateProfileCard();
    if(users[currentUser]?.isAdmin){ document.getElementById('admin-panel').style.display='block'; renderAdminPanel(); }
    startGhostAnimation();
  }

  function updateProfileCard(){
    const u=users[currentUser]; if(!u) return;
    document.getElementById('profile-name').textContent=currentUser;
    document.getElementById('profile-bio').textContent=u.bio;
    document.getElementById('followers-count').textContent=u.followers.length;
    document.getElementById('following-count').textContent=u.following.length;
    document.getElementById('verified-badge').textContent = u.followers.length>=1000?'✔ Verified':'';
  }

  function updateBio(){ users[currentUser].bio=document.getElementById('bio-input').value.trim(); updateProfileCard(); }

  function updateProfilePic(){
    const file=document.getElementById('profile-pic-file').files[0]; if(!file){ alert('Select an image'); return;}
    users[currentUser].profilePic = URL.createObjectURL(file); renderFeed();
  }

  function renderUsers(){
    const container=document.getElementById('users-container'); container.innerHTML='';
    for(const u in users){ if(u===currentUser||users[u].blocked) continue;
      const div=document.createElement('div'); div.className='card';
      div.innerHTML=`<strong>${u}</strong> <span>${users[u].followers.length>=1000?'✔ Verified':''}</span><br>Followers: ${users[u].followers.length} <button class='follow-btn' onclick='toggleFollow("${u}")'>${users[currentUser].following.includes(u)?'Unfollow':'Follow'}</button>`;
      container.appendChild(div);
    }
  }

  function toggleFollow(user){
    if(users[currentUser].following.includes(user)){ users[currentUser].following = users[currentUser].following.filter(f=>f!==user); users[user].followers = users[user].followers.filter(f=>f!==currentUser);}
    else{ users[currentUser].following.push(user); users[user].followers.push(currentUser);}
    updateProfileCard(); renderUsers();
  }

  function containsBannedWords(text){ return bannedWords.some(w=>text.toLowerCase().includes(w)); }

  function uploadVideo(){
    const title=document.getElementById('video-title').value.trim();
    const file=document.getElementById('video-file').files[0];
    const err=document.getElementById('video-error'); err.textContent='';
    if(!title||!file){ err.textContent='Enter title & select file'; return;}
    if(containsBannedWords(title+file.name)){ err.textContent='Contains restricted words'; return;}
    videos.unshift({title,url:URL.createObjectURL(file),uploader:currentUser,likes:0,comments:[],flagged:false});
    renderFeed(); setupFeedAutoplay();
  }

  function renderFeed(){
    const container=document.getElementById('feed-container'); container.innerHTML='';
    videos.forEach((v,index)=>{
      if(users[v.uploader]?.blocked) return;
      const div=document.createElement('div'); div.className='video-card-overlay';
      const userPic = users[v.uploader]?.profilePic || 'https://i.imgur.com/DPxZ2V6.png';
      div.innerHTML=`
        <video class='video' src='${v.url}' autoplay playsinline></video>
        <img src='${userPic}' class='profile-pic' title='${v.uploader}'>
        <div class="sidebar">
          <button onclick='likeVideo(${index})'>❤️ ${v.likes}</button>
          <button onclick='commentVideo(${index})'>💬</button>
          <button onclick='shareVideo(${index})'>🔗</button>
          <button onclick='flagVideo(${index})'>⚠️</button>
        </div>
        <p>${v.title} by <strong>${v.uploader}</strong></p>
      `;
      container.appendChild(div);
    });
  }

  function likeVideo(index){ const v=videos[index]; if(!v.likedBy)v.likedBy=[]; if(!v.likedBy.includes(currentUser)){ v.likes++; v.likedBy.push(currentUser);} renderFeed(); setupFeedAutoplay();}
  function commentVideo(index){ const txt=prompt('Enter comment:'); if(!txt) return; const v=videos[index]; if(!v.comments)v.comments=[]; v.comments.push({user:currentUser,text:txt}); renderFeed(); setupFeedAutoplay();}
  function shareVideo(index){ alert('Share link copied!'); }
  function flagVideo(index){ if(videos[index]) videos[index].flagged=true; renderFeed(); if(users[currentUser]?.isAdmin) renderFlaggedVideos(); }

  function startGhostAnimation(){
    const ghost=document.getElementById('bouncing-ghost'); if(!ghost) return;
    let x=Math.random()*(window.innerWidth-50), y=Math.random()*(window.innerHeight-50);
    let dx=2+Math.random()*3, dy=2+Math.random()*3;
    ghost.style.left=x+'px'; ghost.style.top=y+'px';
    function move(){ x+=dx; y+=dy; if(x<=0||x>=window.innerWidth-50) dx*=-1; if(y<=0||y>=window.innerHeight-50) dy*=-1; ghost.style.left=x+'px'; ghost.style.top=y+'px'; requestAnimationFrame(move); }
    move();
  }

  function setupFeedAutoplay(){
    const container = document.getElementById('feed-container');
    if(!container) return;
    const vids = container.querySelectorAll('video');
    vids.forEach(v=>v.pause());
    if(vids[0]) vids[0].play();
    container.addEventListener('scroll', ()=>{
      const vids = container.querySelectorAll('video');
      vids.forEach(v=>v.pause());
      let index = Math.round(container.scrollTop / container.clientHeight);
      if(vids[index]) vids[index].play();
    });
    container.addEventListener('click', e=>{
      if(e.target.tagName==='VIDEO'){ e.target.paused ? e.target.play() : e.target.pause(); }
    });
  }

  // Expose globally
  window.signup=signup; window.login=login; window.logout=logout; window.updateBio=updateBio;
  window.toggleFollow=toggleFollow; window.uploadVideo=uploadVideo; window.likeVideo=likeVideo;
  window.commentVideo=commentVideo; window.shareVideo=shareVideo; window.flagVideo=flagVideo;
  window.updateProfilePic=updateProfilePic; window.renderFeed=renderFeed; window.renderUsers=renderUsers;
});
function renderAdminPanel(){
  const usersAdminDiv = document.getElementById("users-list-admin");
  const flaggedDiv = document.getElementById("flagged-videos-list");

  if(!usersAdminDiv || !flaggedDiv) return;

  // Clear old content
  usersAdminDiv.innerHTML = "";
  flaggedDiv.innerHTML = "";

  // List all users with block/unblock
  Object.keys(users).forEach(u=>{
    if(u === currentUser) return; // don't show self
    const div = document.createElement("div");
    div.textContent = `${u} - ${users[u].blocked ? "Blocked" : "Active"}`;
    const btn = document.createElement("button");
    btn.textContent = users[u].blocked ? "Unblock" : "Block";
    btn.onclick = ()=>{
      users[u].blocked = !users[u].blocked;
      renderAdminPanel();
    };
    div.appendChild(btn);
    usersAdminDiv.appendChild(div);
  });

  // Show flagged videos
  videos.forEach((v,i)=>{
    if(v.flagged){
      const div = document.createElement("div");
      div.textContent = `${v.title} by ${v.uploader}`;
      const btn = document.createElement("button");
      btn.textContent = "Remove";
      btn.onclick = ()=>{
        videos.splice(i,1);
        renderAdminPanel();
      };
      div.appendChild(btn);
      flaggedDiv.appendChild(div);
    }
  });
}

function renderAdminPanel(){
  const usersAdminDiv = document.getElementById("users-list-admin");
  const flaggedDiv = document.getElementById("flagged-videos-list");

  if(!usersAdminDiv || !flaggedDiv) return;

  usersAdminDiv.innerHTML = "";
  flaggedDiv.innerHTML = "";

  // List all users
  Object.keys(window.users).forEach(u=>{
    if(u === window.currentUser) return;
    const div = document.createElement("div");
    div.textContent = `${u} - ${window.users[u].blocked ? "Blocked" : "Active"}`;
    const btn = document.createElement("button");
    btn.textContent = window.users[u].blocked ? "Unblock" : "Block";
    btn.onclick = ()=>{
      window.users[u].blocked = !window.users[u].blocked;
      renderAdminPanel();
    };
    div.appendChild(btn);
    usersAdminDiv.appendChild(div);
  });

  // Show flagged videos
  window.videos.forEach((v,i)=>{
    if(v.flagged){
      const div = document.createElement("div");
      div.textContent = `${v.title} by ${v.uploader}`;
      const btn = document.createElement("button");
      btn.textContent = "Remove";
      btn.onclick = ()=>{
        window.videos.splice(i,1);
        renderAdminPanel();
      };
      div.appendChild(btn);
      flaggedDiv.appendChild(div);
    }
  });
}
function renderFlaggedVideos(){
  const flaggedDiv = document.getElementById("flagged-videos-list");
  if(!flaggedDiv) return;
  flaggedDiv.innerHTML = "";

  window.videos.forEach((v,i)=>{
    if(v.flagged){
      const div = document.createElement("div");
      div.textContent = `${v.title} by ${v.uploader}`;
      const btn = document.createElement("button");
      btn.textContent = "Remove";
      btn.onclick = ()=>{
        window.videos.splice(i,1);
        renderFlaggedVideos();
      };
      div.appendChild(btn);
      flaggedDiv.appendChild(div);
    }
  });
}
window.users = {
  AdminNiny: {
    password: "1234",
    bio: "",
    followers: [],
    following: [],
    likedVideos: [],
    isAdmin: true,
    blocked: false,
    profilePic: "https://i.imgur.com/niny.jpg"
  }
};
