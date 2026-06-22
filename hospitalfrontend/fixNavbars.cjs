const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'components', 'ui');

const failedFiles = [
    'AdminUpdateProfile.jsx',
    'DoctorAppointments.jsx',
    'DoctorUpdateAppointment.jsx',
    'DepartmentDetail.jsx',
    'DepartmentHome.jsx',
    'DoctorDepartmentList.jsx',
    'UpdateDoctorProfile.jsx',
    'UpdatePrescription.jsx',
    'ViewPrescription.jsx',
    'DoctorSalaryView.jsx'
];

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

function processFile(filePath) {
    if (!failedFiles.includes(path.basename(filePath))) return;
    
    let content = fs.readFileSync(filePath, 'utf8');
    
    let type = null;
    let sidebarStartString = '';
    if (content.includes('className="sidebar"')) {
        type = 'Patient';
        sidebarStartString = '<div className="sidebar">';
    } else if (content.includes('className="workspace-sidebar"')) {
        type = 'Doctor';
        sidebarStartString = '<div className="workspace-sidebar">';
    } else if (content.includes('className="admin-sidebar"')) {
        type = 'Admin';
        sidebarStartString = '<div className="admin-sidebar">';
    } else {
        return; 
    }

    let startIndex = content.indexOf(sidebarStartString);
    if (startIndex === -1) return;

    // Check for comment before
    let commentPatient = '{/* Sidebar */}';
    if(content.lastIndexOf(commentPatient, startIndex) !== -1 && (startIndex - content.lastIndexOf(commentPatient)) < 50) {
        startIndex = content.lastIndexOf(commentPatient, startIndex);
    }

    let mainString = '';
    if (type === 'Patient') {
        mainString = '<div className="main-content">';
    } else if (type === 'Doctor') {
        mainString = '<div className="workspace-main"'; // sometimes it has style attached
    } else if (type === 'Admin') {
        mainString = '<div className="admin-main"';
    }

    let endIndex = content.indexOf(mainString, startIndex);
    if (endIndex === -1) {
        console.log("Could not find main element for " + path.basename(filePath));
        return;
    }
    
    // check for comment before main
    let mainComment = '{/* Main';
    let beforeMain = content.lastIndexOf(mainComment, endIndex);
    if(beforeMain !== -1 && beforeMain > startIndex && (endIndex - beforeMain) < 50) {
        endIndex = beforeMain;
    }

    let activeTabMatch = content.match(/<li[^>]*className="active"[^>]*>([^<]+)<\/li>/);
    let activeTab = "Dashboard"; 
    if (activeTabMatch) {
        activeTab = activeTabMatch[1];
    } else {
         activeTabMatch = content.match(/<li[^>]*className="active"[^>]*onClick=\{[^}]*\}>([^<]+)<\/li>/);
         if(activeTabMatch) activeTab = activeTabMatch[1];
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
            
            // Re-calculate indices since string changed
            startIndex = content.indexOf(sidebarStartString);
            if(content.lastIndexOf(commentPatient, startIndex) !== -1 && (startIndex - content.lastIndexOf(commentPatient)) < 50) {
                startIndex = content.lastIndexOf(commentPatient, startIndex);
            }
            endIndex = content.indexOf(mainString, startIndex);
            beforeMain = content.lastIndexOf(mainComment, endIndex);
            if(beforeMain !== -1 && beforeMain > startIndex && (endIndex - beforeMain) < 50) {
                endIndex = beforeMain;
            }
        }
    }

    const replacement = `<${type}Navbar active="${activeTab}" />\n\n            `;
    
    content = content.substring(0, startIndex) + replacement + content.substring(endIndex);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${path.basename(filePath)}`);
}

walkDir(componentsDir, processFile);
console.log('Done fixing.');
