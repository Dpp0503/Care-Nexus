const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'components', 'ui');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

function processFile(filePath) {
    if (!filePath.endsWith('.jsx')) return;
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Regex to match active=" navigate("something")}>Name"
    const regex = /active=" navigate\("[^"]+"\)\}>([^"]+)"/g;
    
    if (regex.test(content)) {
        content = content.replace(regex, 'active="$1"');
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed syntax in ${path.basename(filePath)}`);
    }
}

walkDir(componentsDir, processFile);
console.log('Syntax fix done.');
