// src/main.jsx
import { render } from 'preact';
import '@fontsource/pixelify-sans/500.css';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/caveat/600.css';
import './styles.css';
import App from './App.jsx';

render(<App />, document.getElementById('app'));
