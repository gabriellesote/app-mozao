// src/main.jsx
import { render } from 'preact';
import '@fontsource/caveat/600.css';
import './styles.css';
import App from './App.jsx';
import { keepInputVisible } from './keyboard.js';
import { keyboardOn } from './Teclado.jsx';

keepInputVisible(keyboardOn());

render(<App />, document.getElementById('app'));
