// bot-vps-fixed.js
const { chromium } = require("playwright");
const fs = require('fs');
const path = require('path');

class ShopifyBot {
  constructor() {
    this.config = {
      baseUrl: "https://firstmillionever.myshopify.com",
      password: "1",
      totalVisits: 10,
      concurrent: 2,
      headless: true,
      debug: true
    };
    
    this.stats = {
      attempted: 0,
      successful: 0,
      failed: 0,
      errors: []
    };
  }

  log(message, level = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = level === 'error' ? '❌' : level === 'warn' ? '⚠️' : 'ℹ️';
    console.log(`[${timestamp}] ${prefix} ${message}`);
    
    if (level === 'error') {
      this.stats.errors.push({ time: timestamp, message });
    }
  }

  async launchBrowser() {
    this.log('Lancement du navigateur...');
    
    try {
      const browser = await chromium.launch({
        headless: this.config.headless,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--no-first-run',
          '--disable-extensions',
          '--disable-background-networking',
          '--disable-sync'
        ],
        timeout: 60000
      });

      this.log(`Navigateur lancé (headless: ${this.config.headless})`);
      return browser;

    } catch (error) {
      this.log(`Échec lancement navigateur: ${error.message}`, 'error');
      throw error;
    }
  }

  async bypassPassword(page) {
    try {
      this.log('Vérification page mot de passe...');
      
      // Attendre un peu
      await page.waitForTimeout(2000);
      
      // Vérifier plusieurs sélecteurs de champ mot de passe
      const passwordSelectors = [
        'input[type="password"]',
        'input#Password',
        'input[name="password"]',
        '[id*="password"]',
        '[name*="password"]'
      ];
      
      let passwordField = null;
      for (const selector of passwordSelectors) {
        passwordField = await page.$(selector);
        if (passwordField) {
          this.log(`Champ mot de passe trouvé avec: ${selector}`);
          break;
        }
      }
      
      if (!passwordField) {
        this.log('Pas de page mot de passe détectée');
        return;
      }
      
      this.log('Page mot de passe détectée, tentative de bypass...');
      
      // Remplir le mot de passe
      await passwordField.fill(this.config.password);
      await page.waitForTimeout(500);
      
      // Chercher le bouton submit
      const submitSelectors = [
        'button[type="submit"]',
        'input[type="submit"]',
        'form button',
        'button:has-text("Enter")',
        'button:has-text("Submit")',
        'button:has-text("Entrer")'
      ];
      
      let submitButton = null;
      for (const selector of submitSelectors) {
        submitButton = await page.$(selector);
        if (submitButton) {
          this.log(`Bouton submit trouvé avec: ${selector}`);
          break;
        }
      }
      
      if (submitButton) {
        await submitButton.click();
        this.log('Clic sur bouton submit...');
        
        // Attendre la navigation
        try {
          await page.waitForNavigation({ 
            waitUntil: 'domcontentloaded', 
            timeout: 15000 
          });
          this.log('Navigation réussie après mot de passe');
        } catch (navError) {
          this.log(`Pas de navigation détectée, attente simple...`, 'warn');
          await page.waitForTimeout(3000);
        }
      } else {
        // Essayer d'appuyer sur Entrée
        this.log('Appui sur Enter...');
        await passwordField.press('Enter');
        await page.waitForTimeout(3000);
      }
      
      // Vérifier si on est sur la bonne page
      const currentUrl = page.url();
      this.log(`URL après bypass: ${currentUrl}`);
      
      // Vérifier si on est toujours sur la page de mot de passe
      const stillPasswordPage = await page.$('input[type="password"]');
      if (stillPasswordPage) {
        this.log('Toujours sur la page mot de passe, bypass échoué', 'warn');
        return false;
      }
      
      this.log('Bypass réussi!');
      return true;
      
    } catch (error) {
      this.log(`Erreur bypassPassword: ${error.message}`, 'error');
      return false;
    }
  }

  async testPageLoad(page, url) {
    try {
      this.log(`Navigation vers: ${url}`);
      
      const response = await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      });
      
      if (!response) {
        this.log(`Pas de réponse HTTP pour ${url}`, 'warn');
        return false;
      }
      
      const status = response.status();
      this.log(`HTTP Status: ${status} pour ${url}`);
      
      if (status >= 400) {
        this.log(`Erreur HTTP ${status}`, 'error');
        return false;
      }
      
      // Vérifier le titre
      const title = await page.title();
      this.log(`Titre de la page: "${title}"`);
      
      // Vérifier le contenu
      const content = await page.content();
      const isShopify = content.includes('shopify') || content.includes('Shopify');
      this.log(`Shopify détecté: ${isShopify}`);
      
      // Vérifier la longueur de la page
      this.log(`Taille HTML: ${content.length} caractères`);
      
      if (content.length < 100) {
        this.log('Page trop courte, probablement vide', 'warn');
        return false;
      }
      
      return true;
      
    } catch (error) {
      this.log(`Erreur testPageLoad: ${error.message}`, 'error');
      return false;
    }
  }

  async simulateVisit(browser, visitId) {
    const visitStart = Date.now();
    this.stats.attempted++;
    
    this.log(`\n=== DÉBUT VISITE #${visitId} ===`);
    
    let context = null;
    let page = null;
    
    try {
      // Créer un contexte avec un User-Agent aléatoire
      const userAgents = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 13_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.1 Safari/605.1.15',
        'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
      ];
      
      const randomUA = userAgents[Math.floor(Math.random() * userAgents.length)];
      
      context = await browser.newContext({
        userAgent: randomUA,
        viewport: { width: 1920, height: 1080 },
        locale: 'fr-FR'
      });
      
      page = await context.newPage();
      
      // Activer le logging réseau
      if (this.config.debug) {
        page.on('request', request => 
          this.log(`→ REQ: ${request.method()} ${request.url()}`)
        );
        page.on('response', response => 
          this.log(`← RES: ${response.status()} ${response.url()}`)
        );
      }
      
      // Tester la page d'accueil
      const homeUrl = this.config.baseUrl;
      const homeLoaded = await this.testPageLoad(page, homeUrl);
      
      if (!homeLoaded) {
        throw new Error('Échec chargement page d\'accueil');
      }
      
      // Bypass mot de passe
      await this.bypassPassword(page);
      
      // Vérifier qu'on est sur la bonne page
      const currentUrl = page.url();
      this.log(`URL actuelle: ${currentUrl}`);
      
      // Si on est redirigé vers une autre page Shopify
      if (currentUrl.includes('myshopify.com') && !currentUrl.includes('password')) {
        this.log('✅ Sur la bonne page Shopify!');
        
        // Prendre screenshot
        // await page.screenshot({ 
        //   path: `screenshot-visit-${visitId}.png`,
        //   fullPage: false 
        // });
        // this.log(`📸 Screenshot sauvegardé`);
        
        // Simuler un comportement humain
        await this.simulateHumanBehavior(page);
        
        // Visiter une autre page (50% de chance)
        if (Math.random() > 0.5) {
          this.log('Visite d\'une deuxième page...');
          await page.goto(`${this.config.baseUrl}/collections/all`, {
            waitUntil: 'domcontentloaded',
            timeout: 15000
          });
          await page.waitForTimeout(2000);
        }
        
        this.stats.successful++;
        this.log(`✅ VISITE #${visitId} RÉUSSIE`);
        
      } else {
        this.log(`⚠️ Pas sur la bonne page: ${currentUrl}`, 'warn');
        throw new Error('Mauvaise page après navigation');
      }
      
    } catch (error) {
      this.stats.failed++;
      this.log(`❌ VISITE #${visitId} ÉCHOUÉE: ${error.message}`, 'error');
      
      // Prendre screenshot d'erreur
      if (page) {
        try {
          await page.screenshot({ 
            path: `error-visit-${visitId}.png`,
            fullPage: false 
          });
          this.log(`📸 Screenshot d'erreur sauvegardé`);
        } catch (screenshotError) {
          this.log(`Erreur screenshot: ${screenshotError.message}`, 'error');
        }
      }
      
    } finally {
      // Nettoyer
      if (page) await page.close();
      if (context) await context.close();
      
      const duration = Date.now() - visitStart;
      this.log(`Durée visite #${visitId}: ${duration}ms\n`);
    }
  }

  async simulateHumanBehavior(page) {
    this.log('Simulation comportement humain...');
    
    try {
      // Attendre un peu
      await page.waitForTimeout(1000 + Math.random() * 2000);
      
      // Faire défiler
      await page.evaluate(() => window.scrollBy(0, 300));
      await page.waitForTimeout(500 + Math.random() * 1000);
      
      await page.evaluate(() => window.scrollBy(0, 500));
      await page.waitForTimeout(500 + Math.random() * 1000);
      
      // Clic aléatoire (20% de chance)
      if (Math.random() > 0.8) {
        const links = await page.$$('a');
        if (links.length > 0) {
          const randomLink = links[Math.floor(Math.random() * links.length)];
          await randomLink.click();
          await page.waitForTimeout(2000 + Math.random() * 3000);
        }
      }
      
      this.log('Comportement humain simulé');
      
    } catch (error) {
      this.log(`Erreur simulateHumanBehavior: ${error.message}`, 'warn');
    }
  }

  async start() {
    this.log('🎬 DÉMARRAGE DU BOT SHOPIFY');
    this.log(`Cible: ${this.config.baseUrl}`);
    this.log(`Visites prévues: ${this.config.totalVisits}`);
    this.log(`Concurrent: ${this.config.concurrent}`);
    this.log('='.repeat(50));
    
    let browser = null;
    
    try {
      // Lancer le navigateur
      browser = await this.launchBrowser();
      
      // Démarrer les visites
      const visitPromises = [];
      const visitsPerProcess = Math.ceil(this.config.totalVisits / this.config.concurrent);
      
      for (let i = 0; i < this.config.concurrent; i++) {
        const processId = i + 1;
        const promise = this.runVisitProcess(browser, processId, visitsPerProcess);
        visitPromises.push(promise);
      }
      
      await Promise.all(visitPromises);
      
    } catch (error) {
      this.log(`Erreur fatale: ${error.message}`, 'error');
    } finally {
      if (browser) {
        await browser.close();
        this.log('Navigateur fermé');
      }
      
      this.displayStats();
      this.saveStats();
    }
  }

  async runVisitProcess(browser, processId, maxVisits) {
    for (let i = 0; i < maxVisits; i++) {
      const globalVisitId = (processId - 1) * maxVisits + i + 1;
      
      if (globalVisitId > this.config.totalVisits) break;
      
      // Délai aléatoire entre les visites
      if (i > 0) {
        const delay = 3000 + Math.random() * 7000;
        this.log(`[Process ${processId}] Attente ${Math.round(delay)}ms avant visite suivante`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      
      await this.simulateVisit(browser, globalVisitId);
    }
  }

  displayStats() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 STATISTIQUES FINALES');
    console.log('='.repeat(50));
    console.log(`Visites tentées: ${this.stats.attempted}`);
    console.log(`Visites réussies: ${this.stats.successful}`);
    console.log(`Visites échouées: ${this.stats.failed}`);
    console.log(`Taux de succès: ${((this.stats.successful / this.stats.attempted) * 100).toFixed(1)}%`);
    
    if (this.stats.errors.length > 0) {
      console.log('\n📋 Erreurs rencontrées:');
      this.stats.errors.forEach((err, i) => {
        console.log(`  ${i+1}. [${err.time}] ${err.message}`);
      });
    }
    
    console.log('='.repeat(50));
  }

  saveStats() {
    const statsData = {
      timestamp: new Date().toISOString(),
      config: this.config,
      stats: this.stats
    };
    
    fs.writeFileSync(
      'bot-stats.json',
      JSON.stringify(statsData, null, 2),
      'utf-8'
    );
    
    this.log('Statistiques sauvegardées dans bot-stats.json');
  }
}

// Exécution
(async () => {
  const bot = new ShopifyBot();
  
  // Gestion des signaux
  process.on('SIGINT', async () => {
    console.log('\n🛑 Arrêt demandé...');
    process.exit(0);
  });
  
  await bot.start();
})();