import { useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { ClientMessage } from '@/types/room/client';
import { CodeQuestion as CQType } from '@/types/test';
import { Socket } from 'socket.io-client';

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
          (e) => {
            sendDataToServer(e!);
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