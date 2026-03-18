export default {
  async fetch(request, env, ctx) {
    // 返回 HTML 页面
    if (request.method === 'GET') {
      return new Response(html, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }

    // 处理图片上传
    if (request.method === 'POST') {
      const formData = await request.formData();
      const image = formData.get('image');

      if (!image) {
        return new Response(JSON.stringify({ error: 'No image provided' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // 调用 Remove.bg API
      const removeBgFormData = new FormData();
      removeBgFormData.append('image_file', image);
      removeBgFormData.append('size', 'auto');

      try {
        const response = await fetch('https://api.remove.bg/v1.0/removebg', {
          method: 'POST',
          headers: {
            'X-Api-Key': env.REMOVE_BG_API_KEY
          },
          body: removeBgFormData
        });

        if (!response.ok) {
          const errorText = await response.text();
          return new Response(JSON.stringify({ error: errorText }), {
            status: response.status,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        return new Response(response.body, {
          headers: {
            'Content-Type': 'image/png',
            'Content-Disposition': 'attachment; filename="no-bg.png"'
          }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    return new Response('Method not allowed', { status: 405 });
  }
};

const html = \`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Quick BG Remover - 图片背景去除</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f8fafc;
      color: #1e293b;
      min-height: 100vh;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem 1rem;
    }
    header {
      text-align: center;
      margin-bottom: 2rem;
    }
    h1 {
      font-size: 2rem;
      color: #6366f1;
      margin-bottom: 0.5rem;
    }
    .subtitle {
      color: #64748b;
    }
    .upload-area {
      background: white;
      border: 2px dashed #cbd5e1;
      border-radius: 12px;
      padding: 3rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
    }
    .upload-area:hover {
      border-color: #6366f1;
      background: #f5f3ff;
    }
    .upload-area.dragover {
      border-color: #6366f1;
      background: #f5f3ff;
    }
    .upload-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    .upload-text {
      font-size: 1.1rem;
      color: #475569;
    }
    .upload-hint {
      color: #94a3b8;
      font-size: 0.875rem;
      margin-top: 0.5rem;
    }
    #fileInput { display: none; }
    
    .result-area {
      display: none;
      margin-top: 2rem;
    }
    .result-area.show { display: block; }
    .images-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    @media (max-width: 640px) {
      .images-row { grid-template-columns: 1fr; }
    }
    .image-box {
      background: white;
      border-radius: 12px;
      padding: 1rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .image-box h3 {
      font-size: 0.875rem;
      color: #64748b;
      margin-bottom: 0.75rem;
    }
    .image-box img {
      width: 100%;
      border-radius: 8px;
      background: repeating-conic-gradient(#e2e8f0 0% 25%, white 0% 50%) 50% / 20px 20px;
    }
    .download-btn {
      display: block;
      width: 100%;
      max-width: 300px;
      margin: 1.5rem auto 0;
      padding: 1rem;
      background: #6366f1;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      transition: background 0.2s;
    }
    .download-btn:hover { background: #4f46e5; }
    .download-btn:disabled { background: #94a3b8; cursor: not-allowed; }
    
    .loading {
      display: none;
      text-align: center;
      padding: 2rem;
    }
    .loading.show { display: block; }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #e2e8f0;
      border-top-color: #6366f1;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    
    footer {
      text-align: center;
      margin-top: 3rem;
      color: #94a3b8;
      font-size: 0.875rem;
    }
    footer a { color: #6366f1; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🖼️ Quick BG Remover</h1>
      <p class="subtitle">一键去除图片背景</p>
    </header>

    <div class="upload-area" id="uploadArea">
      <div class="upload-icon">📁</div>
      <div class="upload-text">点击或拖拽图片到这里</div>
      <div class="upload-hint">支持 PNG, JPG, WEBP (最大 10MB)</div>
      <input type="file" id="fileInput" accept="image/*">
    </div>

    <div class="loading" id="loading">
      <div class="spinner"></div>
      <p>正在处理中...</p>
    </div>

    <div class="result-area" id="resultArea">
      <div class="images-row">
        <div class="image-box">
          <h3>📷 原图</h3>
          <img id="originalImg" alt="Original">
        </div>
        <div class="image-box">
          <h3>✨ 去背图</h3>
          <img id="resultImg" alt="Result">
        </div>
      </div>
      <button class="download-btn" id="downloadBtn">⬇️ 下载去背图片</button>
    </div>

    <footer>
      Powered by <a href="https://www.remove.bg" target="_blank">remove.bg</a> API
    </footer>
  </div>

  <script>
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const loading = document.getElementById('loading');
    const resultArea = document.getElementById('resultArea');
    const originalImg = document.getElementById('originalImg');
    const resultImg = document.getElementById('resultImg');
    const downloadBtn = document.getElementById('downloadBtn');

    let resultBlob = null;

    // 点击上传
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // 拖拽上传
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) processFile(file);
    });

    async function processFile(file) {
      if (!file.type.startsWith('image/')) {
        alert('请上传图片文件');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('图片大小不能超过 10MB');
        return;
      }

      // 显示原图
      originalImg.src = URL.createObjectURL(file);
      
      // 显示加载状态
      uploadArea.style.display = 'none';
      loading.classList.add('show');

      try {
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch('/', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || '处理失败');
        }

        resultBlob = await response.blob();
        resultImg.src = URL.createObjectURL(resultBlob);

        loading.classList.remove('show');
        resultArea.classList.add('show');
      } catch (err) {
        alert('处理失败: ' + err.message);
        uploadArea.style.display = 'block';
        loading.classList.remove('show');
      }
    }

    downloadBtn.addEventListener('click', () => {
      if (!resultBlob) return;
      const url = URL.createObjectURL(resultBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'no-bg.png';
      a.click();
      URL.revokeObjectURL(url);
    });
  </script>
</body>
</html>\`;
