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
    
    if (filePath.includes('Navbar.jsx')) return;
    
    let type = null;
    let sidebarRegex;
    if (content.includes('className="sidebar"')) {
        type = 'Patient';
        sidebarRegex = /(?:\{\/\*\s*Sidebar\s*\*\/\}\s*)?<div className="sidebar">[\s\S]*?<\/div>[\s]*(?=\{\/\*\s*Main Content\s*\*\/\}|<div className="main-content">)/;
    } else if (content.includes('className="workspace-sidebar"')) {
        type = 'Doctor';
        sidebarRegex = /(?:\{\/\*\s*Sidebar\s*\*\/\}\s*)?<div className="workspace-sidebar">[\s\S]*?<\/div>[\s]*(?=\{\/\*\s*Main Area\s*\*\/\}|<div className="workspace-main">)/;
    } else if (content.includes('className="admin-sidebar"')) {
        type = 'Admin';
        sidebarRegex = /(?:\{\/\*\s*Sidebar\s*\*\/\}\s*)?<div className="admin-sidebar">[\s\S]*?<\/div>[\s]*(?=\{\/\*\s*Main Area\s*\*\/\}|<div className="admin-main">)/;
    } else {
        return; // No sidebar
    }

    let navbarImport = '';
    if (type === 'Patient') navbarImport = `import PatientNavbar from "../Profile/PatientNavbar.jsx";\n`;
    if (type === 'Doctor') navbarImport = `import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";\n`;
    if (type === 'Admin') navbarImport = `import AdminNavbar from "../Admin/AdminNavbar.jsx";\n`;

    if (!content.includes(`${type}Navbar`)) {
        const importMatch = [...content.matchAll(/^import.*?;/gm)];
        if (importMatch.length > 0) {
            const lastImportIndex = importMatch[importMatch.length - 1].index + importMatch[importMatch.length - 1][0].length;
            content = content.slice(0, lastImportIndex) + '\n' + navbarImport + content.slice(lastImportIndex);
        } else {
            content = navbarImport + content;
        }
    }

    let activeTabMatch = content.match(/<li[^>]*className="active"[^>]*>([^<]+)<\/li>/);
    let activeTab = "Dashboard"; 
    if (activeTabMatch) {
        activeTab = activeTabMatch[1];
    } else {
         activeTabMatch = content.match(/<li[^>]*className="active"[^>]*onClick=\{[^}]*\}>([^<]+)<\/li>/);
         if(activeTabMatch) activeTab = activeTabMatch[1];
    }

    const replacement = `<${type}Navbar active="${activeTab}" />\n\n            `;
    
    if (sidebarRegex.test(content)) {
        content = content.replace(sidebarRegex, replacement);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${path.basename(filePath)}`);
    } else {
        console.log(`Failed to match sidebar regex in ${path.basename(filePath)}`);
        // Try fallback regex (just matching the first div with the class up to the next div with main-content class)
        // Wait, nested divs make regex for HTML dangerous.
        // I will just print it.
    }
}

walkDir(componentsDir, processFile);
console.log('Done.');
