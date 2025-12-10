// diagnostic.js
const { chromium } = require('playwright');
const dns = require('dns');
const { exec } = require('child_process');
const util = require('util');

const execPromise = util.promisify(exec);

async function runDiagnostics(url) {
  console.log(`🔧 DIAGNOSTIC COMPLET POUR: ${url}`);
  console.log('='.repeat(60));

  // 1. Résolution DNS
  console.log('\n1. 📡 Résolution DNS:');
  const hostname = new URL(url).hostname;
  try {
    const addresses = await util.promisify(dns.resolve4)(hostname);
    console.log(`✅ DNS résolu: ${addresses.join(', ')}`);
  } catch (err) {
    console.error(`❌ DNS échec: ${err.message}`);
  }

  // 2. Ping
  console.log('\n2. 🏓 Test de ping:');
  try {
    const { stdout } = await execPromise(`ping -c 3 ${hostname}`);
    console.log(`✅ Ping réussi:\n${stdout.substring(0, 300)}`);
  } catch (err) {
    console.error(`❌ Ping échec: ${err.message}`);
  }

  // 3. Curl simple
  console.log('\n3. 🌐 Test HTTP avec curl:');
  try {
    const { stdout } = await execPromise(`curl -I -s ${url} | head -20`);
    console.log(`✅ Headers HTTP:\n${stdout}`);
  } catch (err) {
    console.error(`❌ Curl échec: ${err.message}`);
  }

  // 4. Test Playwright complet
  console.log('\n4. 🎯 Test Playwright avancé:');
  
  let browser = null;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      timeout: 30000
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    // Intercepter toutes les requêtes
    const requests = [];
    const responses = [];
    
    page.on('request', req => {
      requests.push({
        url: req.url(),
        method: req.method(),
        resourceType: req.resourceType()
      });
    });
    
    page.on('response', res => {
      responses.push({
        url: res.url(),
        status: res.status(),
        headers: res.headers()
      });
    });

    console.log(`Navigating to: ${url}`);
    const response = await page.goto(url, {
      waitUntil: 'networkidle',
      timeout: 45000
    });

    console.log(`\n📊 Résultat navigation:`);
    console.log(`- URL finale: ${page.url()}`);
    console.log(`- Status HTTP: ${response ? response.status() : 'N/A'}`);
    console.log(`- Titre: "${await page.title()}"`);
    
    // Vérifier Shopify
    const isShopify = await page.evaluate(() => {
      const html = document.documentElement.innerHTML;
      return html.includes('shopify') || html.includes('Shopify');
    });
    console.log(`- Shopify détecté: ${isShopify}`);
    
    // Vérifier le contenu
    const contentLength = await page.evaluate(() => document.body.innerHTML.length);
    console.log(`- Taille contenu: ${contentLength} caractères`);
    
    // Vérifier les scripts
    const scripts = await page.$$eval('script', scripts => 
      scripts.map(s => s.src || 'inline').filter(s => s.includes('shopify'))
    );
    console.log(`- Scripts Shopify trouvés: ${scripts.length}`);
    
    // Vérifier les balises meta Shopify
    const metaTags = await page.$$eval('meta', metas => 
      metas.filter(m => m.content && m.content.includes('shopify')).length
    );
    console.log(`- Balises meta Shopify: ${metaTags}`);
    
    // Prendre screenshot
    await page.screenshot({ path: 'diagnostic-screenshot.png' });
    console.log(`📸 Screenshot: diagnostic-screenshot.png`);
    
    // Sauvegarder le HTML
    const html = await page.content();
    fs.writeFileSync('diagnostic-page.html', html.substring(0, 5000));
    console.log(`📄 HTML extrait sauvegardé (5000 premiers caractères)`);
    
    console.log(`\n📊 Statistiques réseau:`);
    console.log(`- Requêtes: ${requests.length}`);
    console.log(`- Réponses: ${responses.length}`);
    
    // Afficher les erreurs
    const errorResponses = responses.filter(r => r.status >= 400);
    if (errorResponses.length > 0) {
      console.log(`\n⚠️ Réponses d'erreur:`);
      errorResponses.slice(0, 5).forEach(r => {
        console.log(`  ${r.status} - ${r.url}`);
      });
    }
    
    // Vérifier la protection par mot de passe
    const hasPassword = await page.$('input[type="password"]');
    console.log(`\n🔐 Protection mot de passe: ${hasPassword ? 'OUI' : 'NON'}`);
    
    if (hasPassword) {
      console.log('Tentative de bypass...');
      await page.fill('input[type="password"]', '1');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);
      
      console.log(`Nouvelle URL: ${page.url()}`);
      const newHasPassword = await page.$('input[type="password"]');
      console.log(`Toujours protégé: ${newHasPassword ? 'OUI' : 'NON'}`);
    }
    
    await browser.close();
    console.log('\n✅ Diagnostic terminé avec succès');
    
  } catch (error) {
    console.error(`❌ Erreur diagnostic: ${error.message}`);
    if (browser) await browser.close();
  }
}

// Exécution
const targetUrl = process.argv[2] || 'https://firstmillionever.myshopify.com';
runDiagnostics(targetUrl).catch(console.error);