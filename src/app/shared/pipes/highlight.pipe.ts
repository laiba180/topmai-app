import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({ name: 'highlight' })
export class HighlightPipe implements PipeTransform {

    constructor(private sanitizer: DomSanitizer) {}

    transform(text: string, search: string): SafeHtml {
        try {
            if (text) {
                text = text.toString();

                // 1. Detectar y reemplazar URLs por enlaces clickeables
                const urlRegex = /(https?:\/\/[^\s]+)/g;
                text = text.replace(urlRegex, (url) => {
                    return `<a href="${url}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" style="color: blue;">${url}</a>`;
                });

                // 2. Aplicar highlight si hay término de búsqueda
                if (search && search.trim().length > 0) {
                    let pattern = search.trim().replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
                    pattern = pattern.split(' ').filter((t) => t.length > 0).join('|');
                    const regex = new RegExp(pattern, 'gi');

                    text = text.replace(regex, (match) => `<span class="highlight">${match}</span>`);
                }
            }
        } catch (exception) {
            console.error('error in highlight:', exception);
        }

        // 3. Devolver HTML seguro
        return this.sanitizer.bypassSecurityTrustHtml(text);
    }
}
