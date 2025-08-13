import { useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { ClientMessage } from '@/types/client';
import { CodeQuestionType } from '@/types/test';
import { Socket } from 'socket.io-client';

interface CodeQuestionProps extends CodeQuestionType {
  theme: 'vs-dark' | 'light';
  value: string;
  socket: Socket | null;
}
interface Language {
  name: string;
  file: string;
}

export default function CodeQuestion({ theme, value, socket }: CodeQuestionProps) {
  const supportedLanguages = [
    {
      name: 'javascript',
      file: 'js'
    },
    {
      name: 'python',
      file: 'py'
    },
  ];
  const editorRef = useRef('');
  const [language, setlanguage] = useState<Language>(supportedLanguages[0]);
  const [output, setOutput] = useState<string>('');

  const handleEditorDidMount = (editor: monaco.editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;
  };
  function logCode() {
    console.log(editorRef.current.getValue());
  }

  async function ExecuteCode() {
    const response = await fetch('http://localhost:80/api/code', {
      method: 'POST',
      body: JSON.stringify({ code: editorRef.current.getValue(), language: language }),
      headers: {
        'Content-Type': 'application/json',
      }
    });
    const data = await response.json();
    if (data.success) {
      setOutput(data.data);
    }
    else {
      setOutput('Was not possible to run the code');
    }
  }

  return (
    <div style={{ height: '500px', width: '100%' }}>
      <Editor
        height='100%'
        language={language.name}
        theme={theme}
        value={"//" + value}
        onMount={handleEditorDidMount}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
        }}
        onChange={
          () => {
            const message: ClientMessage = {
              questionType: 'CodeQuestion',
              data: editorRef.current.getValue(),
            }
          }
        }
      />
      <select className='bg-gray-900' name='language' onChange={(e) => {
        const selectedOption = e.target.options[e.target.selectedIndex];
        setlanguage({ name: selectedOption.text, file: selectedOption.value });
      }}>
        {supportedLanguages.map((language) => {
          return (
            <option value={language.file}> {language.name}</option>
          )
        })}
      </select>

      <button onClick={ExecuteCode}>Send Code</button>
      {output.length > 0 ? <p>{output}</p> : <p></p>}
    </div>
  );
};