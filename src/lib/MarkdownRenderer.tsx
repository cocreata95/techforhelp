import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

// Lightweight, zero-cloud, secure Markdown renderer for local AI responses
export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  const renderInline = (text: string): React.ReactNode[] => {
    // Split by bold (**text**), inline code (`code`), or math formatting
    const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

    return tokens.map((token, i) => {
      if (token.startsWith('**') && token.endsWith('**')) {
        return <strong key={i}>{token.slice(2, -2)}</strong>;
      }
      if (token.startsWith('`') && token.endsWith('`')) {
        return <code key={i}>{token.slice(1, -1)}</code>;
      }
      return token;
    });
  };

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let tableRows: string[] = [];
  let inList = false;
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key}>
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  const flushTable = (key: string) => {
    if (tableRows.length > 0) {
      const parsedRows = tableRows
        .filter(r => !r.includes('---') && !r.includes(':---'))
        .map(r => r.split('|').filter((_, idx, arr) => idx !== 0 && idx !== arr.length - 1).map(c => c.trim()));

      if (parsedRows.length > 0) {
        const header = parsedRows[0];
        const body = parsedRows.slice(1);

        elements.push(
          <div key={key} style={{ overflowX: 'auto', margin: '0.5rem 0' }}>
            <table>
              <thead>
                <tr>
                  {header.map((col, idx) => (
                    <th key={idx}>{renderInline(col)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{renderInline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      tableRows = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Table detection
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushList(`list-before-table-${i}`);
      tableRows.push(trimmed);
      continue;
    } else if (tableRows.length > 0) {
      flushTable(`table-${i}`);
    }

    // List detection
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      inList = true;
      listItems.push(trimmed.slice(2).trim());
      continue;
    } else if (inList) {
      flushList(`list-${i}`);
    }

    // Horizontal Rule
    if (trimmed === '---' || trimmed === '***') {
      elements.push(<hr key={`hr-${i}`} />);
      continue;
    }

    // Headers
    if (trimmed.startsWith('### ')) {
      elements.push(<h3 key={`h3-${i}`}>{renderInline(trimmed.slice(4))}</h3>);
      continue;
    }
    if (trimmed.startsWith('#### ')) {
      elements.push(<h4 key={`h4-${i}`}>{renderInline(trimmed.slice(5))}</h4>);
      continue;
    }
    if (trimmed.startsWith('##### ')) {
      elements.push(<h5 key={`h5-${i}`}>{renderInline(trimmed.slice(6))}</h5>);
      continue;
    }

    // Regular paragraphs
    if (trimmed) {
      elements.push(<p key={`p-${i}`}>{renderInline(line)}</p>);
    }
  }

  flushList('final-list');
  flushTable('final-table');

  return <div>{elements}</div>;
}
