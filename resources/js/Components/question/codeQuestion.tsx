// @ts-nocheck
import { useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { ClientMessage } from '@/types/room/client';
import { CodeQuestion as CQType } from '@/types/test';
import { Socket } from 'socket.io-client';
import { CirclePlay, Play } from 'lucide-react';

interface CodeQuestionProps extends CQType {
  theme: 'vs-dark' | 'light';
  value: string;
  socket: Socket;
  instructorId: string;
}
interface Language {
  name: string;
  file: string;
}

export default function CodeQuestion({ theme, value, socket, instructorId, id }: CodeQuestionProps) {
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

  const sendDataToServer = (data: string) => {
    const message: ClientMessage = {
      id: socket.id!,
      questionType: 'CodeQuestion',
      questionId: id,
      data: data
    }
    socket.emit("student_message", { instructorSocketId: instructorId, message });
  }


  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">

      <div className="h-[400px]">
        <Editor
          height="100%"
          language={language.name}
          theme={theme} 
          value={language.file === "js" ? "// " + value : "# "+value} // statement as code comentary
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            roundedSelection: false,
          }}
          onChange={(e) => {
            if (e) sendDataToServer(e);
          }}
        />
      </div>

      <div className="flex items-center justify-between p-2 bg-background-light dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
        <div className="flex items-center gap-2">
          <label htmlFor="language-select" className="text-sm font-medium text-foreground dark:text-foreground-dark">
            Linguagem:
          </label>
          <select
            id="language-select"
            className='w-32 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-500 rounded-md px-2 py-1 text-sm focus:ring-main focus:border-main'
            name='language'
            onChange={(e) => {
              const selectedOption = e.target.options[e.target.selectedIndex];
              setlanguage({ name: selectedOption.text, file: selectedOption.value });
            }}
          >
            {supportedLanguages.map((lang) => (
              <option key={lang.file} value={lang.file}> {lang.name}</option>
            ))}
          </select>
        </div>

        <button
          onClick={ExecuteCode}
          className="px-4 py-2 bg-main text-white rounded-md hover:bg-main_hover transition-colors text-sm font-semibold flex items-center gap-2"
        >
          <CirclePlay/>
          Testar Código
        </button>
      </div>

      {output.length > 0 && (
        <div className="p-4 bg-gray-900 text-white font-mono text-sm border-t border-gray-200 dark:border-gray-600">
          <p className="font-bold mb-2 text-gray-400">Saída:</p>
          <pre className="whitespace-pre-wrap">{output}</pre>
        </div>
      )}
    </div>
  );
};