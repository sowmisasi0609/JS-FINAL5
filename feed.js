        /* ======= Classes ======= */
        class Post {
            constructor({ id, user, content, likes = 0, comments = [] }) {
                this.id = id;
                this.user = user;
                this.content = content;
                this.likes = likes;
                this.comments = comments;
            }

            addLike() { this.likes += 1; }
            addComment(comment) { this.comments.push(comment); }
        }

        class Feed {
            constructor(posts = []) { this.posts = posts.map(p => new Post(p)); }
            addPost(post) { this.posts.unshift(new Post(post)); this.saveToStorage(); }
            saveToStorage() { localStorage.setItem("posts", JSON.stringify(this.posts)); }
            loadFromStorage() {
                const saved = JSON.parse(localStorage.getItem("posts")) || [];
                this.posts = saved.map(p => new Post(p));
            }
        }

        /* ======= DOM & Events ======= */
        const feedContainer = document.getElementById("feed");
        const feed = new Feed();
        feed.loadFromStorage();

        function renderPost(post) {
            const { id, user, content, likes, comments } = post;
            const postDiv = document.createElement("div");
            postDiv.className = "post-card";
            postDiv.innerHTML = `
    <h4>${user}</h4>
    <p>${content}</p>
    <button class="like-btn" data-id="${id}">❤️ ${likes}</button>
    <div class="comments">
      ${comments.map(c => `<p><b>${c.user}:</b> ${c.text}</p>`).join("")}
    </div>
    <form class="comment-form" data-id="${id}">
      <input type="text" name="comment" placeholder="Add comment" required />
      <button type="submit">Comment</button>
    </form>
  `;
            feedContainer.appendChild(postDiv);
        }

        feed.posts.forEach(renderPost);

        /* Like & Comment Events */
        feedContainer.addEventListener("click", (e) => {
            if (e.target.classList.contains("like-btn")) {
                const id = e.target.dataset.id;
                const post = feed.posts.find(p => p.id == id);
                post.addLike();
                feed.saveToStorage();
                e.target.textContent = `❤️ ${post.likes}`;
            }
        });

        feedContainer.addEventListener("submit", (e) => {
            if (e.target.classList.contains("comment-form")) {
                e.preventDefault();
                const id = e.target.dataset.id;
                const commentText = e.target.comment.value;
                const post = feed.posts.find(p => p.id == id);
                const loggedUser = sessionStorage.getItem("user") || "Guest";
                post.addComment({ user: loggedUser, text: commentText });
                feed.saveToStorage();
                e.target.previousElementSibling.innerHTML += `<p><b>${loggedUser}:</b> ${commentText}</p>`;
                e.target.reset();
            }
        });

        /* ======= Fetch Posts from API ======= */
        async function fetchPosts() {
            try {
                const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
                if (!res.ok) throw new Error("Failed to fetch posts");
                const data = await res.json();
                data.forEach(d => feed.addPost({
                    id: d.id + Date.now(), // unique id
                    user: `User ${d.userId}`,
                    content: d.title,
                    likes: 0,
                    comments: []
                }));
                feedContainer.innerHTML = "";
                feed.posts.forEach(renderPost);
            } catch (err) {
                feedContainer.innerHTML = `<p class="error">${err.message}</p>`;
            }
        }

        /* ======= Init ======= */
        sessionStorage.setItem("user", "Abi"); // example logged-in user
        fetchPosts();
