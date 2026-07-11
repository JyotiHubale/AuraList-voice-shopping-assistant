import { describe, it, expect } from 'vitest';
import { parseCommand } from './nlp.js';

describe('NLP Command Parser', () => {
  describe('English Commands', () => {
    it('should parse simple add command', () => {
      const result = parseCommand('Add milk', 'en');
      expect(result).toEqual({
        intent: 'ADD',
        item: 'milk',
        quantity: 1,
        unit: '',
        priceLimit: null,
        raw: 'Add milk'
      });
    });

    it('should parse add command with digit quantity', () => {
      const result = parseCommand('Add 3 apples', 'en');
      expect(result).toEqual({
        intent: 'ADD',
        item: 'apples',
        quantity: 3,
        unit: '',
        priceLimit: null,
        raw: 'Add 3 apples'
      });
    });

    it('should parse add command with word quantity and units', () => {
      const result = parseCommand('Add two bottles of milk', 'en');
      expect(result).toEqual({
        intent: 'ADD',
        item: 'milk',
        quantity: 2,
        unit: 'bottles of',
        priceLimit: null,
        raw: 'Add two bottles of milk'
      });
    });

    it('should parse remove command', () => {
      const result = parseCommand('Remove milk', 'en');
      expect(result).toEqual({
        intent: 'REMOVE',
        item: 'milk',
        quantity: 1,
        unit: '',
        priceLimit: null,
        raw: 'Remove milk'
      });
    });

    it('should parse search command', () => {
      const result = parseCommand('Find me organic apples', 'en');
      expect(result).toEqual({
        intent: 'SEARCH',
        item: 'organic apples',
        quantity: 1,
        unit: '',
        priceLimit: null,
        raw: 'Find me organic apples'
      });
    });

    it('should parse search command with price limit', () => {
      const result = parseCommand('Find toothpaste under $5', 'en');
      expect(result).toEqual({
        intent: 'SEARCH',
        item: 'toothpaste',
        quantity: 1,
        unit: '',
        priceLimit: 5,
        raw: 'Find toothpaste under $5'
      });
    });

    it('should parse clear list command', () => {
      const result = parseCommand('clear list', 'en');
      expect(result.intent).toBe('CLEAR');
    });

    it('should parse help command', () => {
      const result = parseCommand('help', 'en');
      expect(result.intent).toBe('HELP');
    });

    it('should fallback to ADD for unrecognized command patterns', () => {
      const result = parseCommand('chocolate cookies', 'en');
      expect(result).toEqual({
        intent: 'ADD',
        item: 'chocolate cookies',
        quantity: 1,
        unit: '',
        priceLimit: null,
        raw: 'chocolate cookies'
      });
    });
  });

  describe('Spanish Commands', () => {
    it('should parse add command', () => {
      const result = parseCommand('agregar 2 manzanas', 'es');
      expect(result).toEqual({
        intent: 'ADD',
        item: 'manzanas',
        quantity: 2,
        unit: '',
        priceLimit: null,
        raw: 'agregar 2 manzanas'
      });
    });

    it('should parse remove command', () => {
      const result = parseCommand('quitar leche', 'es');
      expect(result.intent).toBe('REMOVE');
      expect(result.item).toBe('leche');
    });

    it('should parse search with price limit', () => {
      const result = parseCommand('buscar manzana por menos de 4', 'es');
      expect(result.intent).toBe('SEARCH');
      expect(result.item).toBe('manzana');
      expect(result.priceLimit).toBe(4);
    });
  });

  describe('French Commands', () => {
    it('should parse add command', () => {
      const result = parseCommand('ajouter trois sacs de pommes', 'fr');
      expect(result).toEqual({
        intent: 'ADD',
        item: 'pommes',
        quantity: 3,
        unit: 'sacs de',
        priceLimit: null,
        raw: 'ajouter trois sacs de pommes'
      });
    });

    it('should parse remove command', () => {
      const result = parseCommand('supprimer lait', 'fr');
      expect(result.intent).toBe('REMOVE');
      expect(result.item).toBe('lait');
    });
  });

  describe('Hindi / Hinglish Commands', () => {
    it('should parse native add command', () => {
      const result = parseCommand('दो सेब जोड़ें', 'hi');
      expect(result).toEqual({
        intent: 'ADD',
        item: 'सेब',
        quantity: 2,
        unit: '',
        priceLimit: null,
        raw: 'दो सेब जोड़ें'
      });
    });

    it('should parse transliterated remove command', () => {
      const result = parseCommand('doodh hatao', 'hi');
      expect(result).toEqual({
        intent: 'REMOVE',
        item: 'doodh',
        quantity: 1,
        unit: '',
        priceLimit: null,
        raw: 'doodh hatao'
      });
    });

    it('should parse search with price filter in Hindi', () => {
      const result = parseCommand('5 रुपये से कम में टूथपेस्ट ढूँढें', 'hi');
      expect(result.intent).toBe('SEARCH');
      expect(result.item).toBe('टूथपेस्ट');
      expect(result.priceLimit).toBe(5);
    });
  });
});
