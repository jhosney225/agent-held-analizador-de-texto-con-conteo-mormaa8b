```javascript
const fs = require('fs');
const readline = require('readline');
const path = require('path');

// Clase para analizar texto
class TextAnalyzer {
  constructor(text) {
    this.text = text;
    this.words = [];
    this.sentences = [];
    this.analyze();
  }

  analyze() {
    // Dividir en palabras
    this.words = this.text
      .toLowerCase()
      .match(/\b[\w']+\b/g) || [];

    // Dividir en oraciones
    this.sentences = this.text
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  getWordCount() {
    return this.words.length;
  }

  getUniqueWords() {
    return new Set(this.words).size;
  }

  getSentenceCount() {
    return this.sentences.length;
  }

  getCharacterCount(includeSpaces = true) {
    if (includeSpaces) {
      return this.text.length;
    }
    return this.text.replace(/\s/g, '').length;
  }

  getAverageWordLength() {
    if (this.words.length === 0) return 0;
    const totalChars = this.words.reduce((sum, word) => sum + word.length, 0);
    return (totalChars / this.words.length).toFixed(2);
  }

  getWordFrequency(limit = 10) {
    const frequency = {};
    this.words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([word, count]) => ({ word, count }));
  }

  getLongestWords(limit = 5) {
    return [...new Set(this.words)]
      .sort((a, b) => b.length - a.length)
      .slice(0, limit)
      .map(word => ({ word, length: word.length }));
  }

  getReadabilityScore() {
    const words = this.getWordCount();
    const sentences = this.getSentenceCount();
    const avgWordsPerSentence = sentences > 0 ? words / sentences : 0;
    const avgWordLength = parseFloat(this.getAverageWordLength());
    
    // Fórmula simplificada de Flesch-Kincaid
    const score = (avgWordsPerSentence * 1.015) + (avgWordLength * 11.4) - 34.6;
    return Math.max(0, score.toFixed(2));
  }

  generateReport() {
    return {
      totalWords: this.getWordCount(),
      uniqueWords: this.getUniqueWords(),
      totalSentences: this.getSentenceCount(),
      totalCharacters: this.getCharacterCount(true),
      charactersWithoutSpaces: this.getCharacterCount(false),
      averageWordLength: this.getAverageWordLength(),
      wordsPerSentence: (this.getWordCount() / this.getSentenceCount()).toFixed(2),
      readabilityScore: this.getReadabilityScore(),
      topWords: this.getWordFrequency(10),
      longestWords: this.getLongestWords(5)
    };
  }
}

// Función para mostrar reporte formateado
function displayReport(report) {
  console.log('\n' + '='.repeat(60));
  console.log('          ANÁLISIS DE TEXTO - REPORTE COMPLETO');
  console.log('='.repeat(60) + '\n');

  console.log('📊 ESTADÍSTICAS GENERALES:');
  console.log(`   Total de palabras: ${report.totalWords}`);
  console.log(`   Palabras únicas: ${report.uniqueWords}`);
  console.log(`   Total de oraciones: ${report.totalSentences}`);
  console.log(`   Caracteres totales: ${report.totalCharacters}`);
  console.log(`   Caracteres sin espacios: ${report.charactersWithoutSpaces}`);

  console.log('\n📈 PROMEDIOS:');
  console.log(`   Longitud promedio de palabra: ${report.averageWordLength} caracteres`);
  console.log(`   Palabras por oración: ${report.wordsPerSentence}`);
  console.log(`   Puntuación de legibilidad: ${report.readabilityScore}`);

  console.log('\n🔤 TOP 10 PALABRAS MÁS FRECUENTES:');
  report.topWords.forEach((item, index) => {
    console.log(`   ${index + 1}. "${item.word}" - ${item.count} veces`);
  });

  console.log('\n📏 PALABRAS MÁS LARGAS:');
  report.longestWords.forEach((item, index) => {
    console.log(`   ${index + 1}. "${item.word}" - ${item.length} caracteres`);
  });

  console.log('\n' + '='.repeat(60) + '\n');
}

// Función para leer archivo
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    console.error(`Error al leer archivo: ${error.message}`);
    return null;
  }
}

// Función para procesar entrada interactiva
async function interactiveMode() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (prompt) => {
    return new Promise(resolve => {
      rl.question(