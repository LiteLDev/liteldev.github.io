// Docs-engine labels that are not part of the shared chrome strings (components/i18n.ts): the header's
// resources slot and the 404 title. Same 9 UI languages as the chrome; resolved with resolveUiLocale.
import { resolveUiLocale, type UiLocale } from '../../components/i18n.ts';

export interface DocsStrings {
  /** Heading of the resources list in the drawer. */
  resources: string;
  download: string;
  changelog: string;
  /** Accessible name of the repository icon: '{name}' = the project. */
  onGithub: string;
  /** <title> of the 404 page: 'Page not found - <site>' (D7). */
  pageNotFound: string;
  /** Heading of a page's footnotes, and the label of their back links ('Back to reference 1'). */
  footnotes: string;
  backToRef: string;
  /** Default titles of the admonitions in this language (none for English: the markdown's own defaults). */
  admonitions?: Partial<Record<'note' | 'tip' | 'info' | 'warning' | 'danger' | 'caution' | 'important' | 'details', string>>;
}

const STRINGS: Record<UiLocale, DocsStrings> = {
  en: { resources: 'Resources', download: 'Download', changelog: 'Changelog', onGithub: '{name} on GitHub', pageNotFound: 'Page not found', footnotes: 'Footnotes', backToRef: 'Back to reference' },
  'zh-CN': { resources: '资源', download: '下载', changelog: '更新日志', onGithub: 'GitHub 上的 {name}', pageNotFound: '页面未找到', footnotes: '脚注', backToRef: '返回引用', admonitions: { note: '备注', tip: '提示', info: '信息', warning: '警告', danger: '危险', caution: '小心', important: '重要', details: '详情' } },
  'zh-HK': { resources: '資源', download: '下載', changelog: '更新日誌', onGithub: 'GitHub 上的 {name}', pageNotFound: '找不到頁面', footnotes: '註腳', backToRef: '返回引用', admonitions: { note: '備註', tip: '提示', info: '資訊', warning: '警告', danger: '危險', caution: '小心', important: '重要', details: '詳情' } },
  es: { resources: 'Recursos', download: 'Descargar', changelog: 'Cambios', onGithub: '{name} en GitHub', pageNotFound: 'Página no encontrada', footnotes: 'Notas al pie', backToRef: 'Volver a la referencia', admonitions: { note: 'Nota', tip: 'Consejo', info: 'Información', warning: 'Advertencia', danger: 'Peligro', caution: 'Precaución', important: 'Importante', details: 'Detalles' } },
  ru: { resources: 'Ресурсы', download: 'Скачать', changelog: 'Изменения', onGithub: '{name} на GitHub', pageNotFound: 'Страница не найдена', footnotes: 'Сноски', backToRef: 'Вернуться к ссылке', admonitions: { note: 'Примечание', tip: 'Совет', info: 'Информация', warning: 'Предупреждение', danger: 'Опасно', caution: 'Осторожно', important: 'Важно', details: 'Подробнее' } },
  de: { resources: 'Ressourcen', download: 'Download', changelog: 'Änderungen', onGithub: '{name} auf GitHub', pageNotFound: 'Seite nicht gefunden', footnotes: 'Fußnoten', backToRef: 'Zurück zum Verweis', admonitions: { note: 'Hinweis', tip: 'Tipp', info: 'Info', warning: 'Warnung', danger: 'Gefahr', caution: 'Vorsicht', important: 'Wichtig', details: 'Details' } },
  ja: { resources: 'リソース', download: 'ダウンロード', changelog: '変更履歴', onGithub: 'GitHub の {name}', pageNotFound: 'ページが見つかりません', footnotes: '脚注', backToRef: '参照に戻る', admonitions: { note: '注記', tip: 'ヒント', info: '情報', warning: '警告', danger: '危険', caution: '注意', important: '重要', details: '詳細' } },
  ko: { resources: '리소스', download: '다운로드', changelog: '변경 사항', onGithub: 'GitHub의 {name}', pageNotFound: '페이지를 찾을 수 없음', footnotes: '각주', backToRef: '참조로 돌아가기', admonitions: { note: '참고', tip: '팁', info: '정보', warning: '경고', danger: '위험', caution: '주의', important: '중요', details: '자세히' } },
  fr: { resources: 'Ressources', download: 'Télécharger', changelog: 'Nouveautés', onGithub: '{name} sur GitHub', pageNotFound: 'Page introuvable', footnotes: 'Notes de bas de page', backToRef: 'Retour à la référence', admonitions: { note: 'Remarque', tip: 'Astuce', info: 'Info', warning: 'Avertissement', danger: 'Danger', caution: 'Attention', important: 'Important', details: 'Détails' } },
};

export function docsStrings(lang: string | undefined): DocsStrings {
  return STRINGS[resolveUiLocale(lang)];
}
