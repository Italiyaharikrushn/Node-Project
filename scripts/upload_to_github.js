const fs = require('fs');
const path = require('path');
const https = require('https');

const ROOT = path.resolve(__dirname, '..');

function apiRequest(method, apiPath, token, body) {
  const data = body ? JSON.stringify(body) : null;
  const options = {
    hostname: 'api.github.com',
    path: apiPath,
    method,
    headers: {
      'User-Agent': 'nodejs-upload-script',
      'Accept': 'application/vnd.github+json',
      'Authorization': `token ${token}`,
    },
  };
  if (data) options.headers['Content-Type'] = 'application/json';

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString();
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch (e) { parsed = raw; }
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) return resolve(parsed);
        const err = new Error('GitHub API error: ' + res.statusCode + ' ' + JSON.stringify(parsed));
        err.status = res.statusCode;
        err.body = parsed;
        reject(err);
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function walk(dir, base = dir) {
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  let files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const rel = path.relative(base, full).replace(/\\/g, '/');
    if (e.isDirectory()) {
      if (['node_modules', '.git'].includes(e.name)) continue;
      const nested = await walk(full, base);
      files = files.concat(nested);
    } else if (e.isFile()) {
      if (rel === 'scripts/upload_to_github.js') continue; // don't upload the uploader itself
      files.push({ full, rel });
    }
  }
  return files;
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  const repoName = process.env.GITHUB_REPO;
  const ownerEnv = process.env.GITHUB_OWNER; // optional
  const isPrivate = (process.env.GITHUB_PRIVATE || 'false').toLowerCase() === 'true';

  if (!token || !repoName) {
    console.error('Usage: set environment variables GITHUB_TOKEN and GITHUB_REPO (and optional GITHUB_OWNER, GITHUB_PRIVATE=true)');
    process.exit(1);
  }

  try {
    // determine owner
    let owner = ownerEnv;
    if (!owner) {
      const user = await apiRequest('GET', '/user', token);
      owner = user.login;
      console.log('Detected GitHub user:', owner);
    }

    // create repo (user or org)
    try {
      console.log('Creating repository', repoName, 'private=', isPrivate);
      await apiRequest('POST', '/user/repos', token, { name: repoName, private: isPrivate });
      console.log('Repository created.');
    } catch (err) {
      if (err.status === 422 && err.body && err.body.errors) {
        console.log('Repository may already exist, continuing...');
      } else {
        throw err;
      }
    }

    // collect files
    const files = await walk(ROOT);
    console.log('Files to upload:', files.length);

    // create blobs
    const blobs = [];
    for (const f of files) {
      const buf = await fs.promises.readFile(f.full);
      const content = buf.toString('base64');
      const resp = await apiRequest('POST', `/repos/${owner}/${repoName}/git/blobs`, token, { content, encoding: 'base64' });
      blobs.push({ path: f.rel, sha: resp.sha });
      process.stdout.write('.');
    }
    process.stdout.write('\n');

    // create tree
    const tree = blobs.map(b => ({ path: b.path, mode: '100644', type: 'blob', sha: b.sha }));
    const treeResp = await apiRequest('POST', `/repos/${owner}/${repoName}/git/trees`, token, { tree });

    // create commit
    const commitResp = await apiRequest('POST', `/repos/${owner}/${repoName}/git/commits`, token, { message: 'Initial commit (uploaded)', tree: treeResp.sha });

    // create branch
    await apiRequest('POST', `/repos/${owner}/${repoName}/git/refs`, token, { ref: 'refs/heads/main', sha: commitResp.sha });

    console.log('Upload complete. Repository URL: https://github.com/' + owner + '/' + repoName);
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
}

main();
