import { useState, useRef } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle2, Upload, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface SheetInfo {
  name: string;
  rowCount: number;
}

type ProcessingState = 'idle' | 'uploading' | 'processing' | 'success' | 'error';

export default function BudgetImport() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<SheetInfo[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [state, setState] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<any>(null);

  const getSheetsQuery = trpc.budgetImport.getSheets.useMutation();
  const processSheetMutation = trpc.budgetImport.processSheet.useMutation();

  const isProcessing = state === 'uploading' || state === 'processing';

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    if (!selectedFile.name.endsWith('.xlsx')) {
      setMessage('Por favor, selecione um arquivo Excel (.xlsx)');
      setState('error');
      return;
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setMessage('Arquivo muito grande. Máximo permitido: 10MB');
      setState('error');
      return;
    }

    setFile(selectedFile);
    setState('uploading');
    setMessage('Processando arquivo...');

    // Read file and get sheets
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const buffer = event.target?.result as ArrayBuffer;
        const result = await getSheetsQuery.mutateAsync(Buffer.from(buffer));

        if (result.success && result.sheets) {
          setSheets(result.sheets);
          setState('idle');
          setMessage('');
          setSelectedSheet('');
          setProgress(0);
        } else {
          setMessage(result.error || 'Erro ao processar arquivo');
          setState('error');
        }
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : 'Erro ao processar arquivo'
        );
        setState('error');
      }
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  const handleProcessSheet = async () => {
    if (!file || !selectedSheet) {
      setMessage('Por favor, selecione uma aba para processar');
      setState('error');
      return;
    }

    setState('processing');
    setProgress(0);
    setMessage('Iniciando importação...');

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const buffer = event.target?.result as ArrayBuffer;
          const result = await processSheetMutation.mutateAsync({
            fileBuffer: Buffer.from(buffer),
            sheetName: selectedSheet,
          });

          if (result.success) {
            setResult(result.result);
            setState('success');
            setProgress(100);
            setMessage('Importação concluída com sucesso!');
          } else {
            setMessage(result.error || 'Erro ao processar planilha');
            setState('error');
          }
        } catch (error) {
          setMessage(
            error instanceof Error ? error.message : 'Erro ao processar planilha'
          );
          setState('error');
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Erro ao processar arquivo'
      );
      setState('error');
    }
  };

  const handleReset = () => {
    setFile(null);
    setSheets([]);
    setSelectedSheet('');
    setState('idle');
    setProgress(0);
    setMessage('');
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
            <CardTitle className="text-2xl">Importador de Orçamento Sankhya</CardTitle>
            <CardDescription className="text-blue-100">
              Faça upload de sua planilha Excel e importe os dados para o banco de dados
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            {/* File Upload Section */}
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={state === 'uploading'}
                />
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-10 h-10 text-slate-400" />
                  <p className="text-sm font-medium text-slate-700">
                    {file ? file.name : 'Clique para selecionar um arquivo Excel'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Máximo 10MB • Formato .xlsx
                  </p>
                </div>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="mt-4"
                  disabled={state === 'uploading'}
                >
                  Selecionar Arquivo
                </Button>
              </div>

              {/* Sheet Selection */}
              {sheets.length > 0 && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Selecione a aba para importar:
                  </label>
                  <Select value={selectedSheet} onValueChange={setSelectedSheet}>
                    <SelectTrigger>
                      <SelectValue placeholder="Escolha uma aba..." />
                    </SelectTrigger>
                    <SelectContent>
                      {sheets.map((sheet) => (
                        <SelectItem key={sheet.name} value={sheet.name}>
                          {sheet.name} ({sheet.rowCount} linhas)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Progress Bar */}
              {state === 'uploading' && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">
                      Processando...
                    </span>
                    <span className="text-sm text-slate-500">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}

              {/* Messages */}
              {message && (
                <Alert
                  className={
                    state === 'error'
                      ? 'border-red-200 bg-red-50'
                      : state === 'success'
                        ? 'border-green-200 bg-green-50'
                        : 'border-blue-200 bg-blue-50'
                  }
                >
                  {state === 'error' ? (
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  ) : state === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                  )}
                  <AlertTitle
                    className={
                      state === 'error'
                        ? 'text-red-800'
                        : state === 'success'
                          ? 'text-green-800'
                          : 'text-blue-800'
                    }
                  >
                    {state === 'error'
                      ? 'Erro'
                      : state === 'success'
                        ? 'Sucesso'
                        : 'Processando'}
                  </AlertTitle>
                  <AlertDescription
                    className={
                      state === 'error'
                        ? 'text-red-700'
                        : state === 'success'
                          ? 'text-green-700'
                          : 'text-blue-700'
                    }
                  >
                    {message}
                  </AlertDescription>
                </Alert>
              )}

              {/* Result Details */}
              {result && state === 'success' && (
                <Card className="bg-green-50 border-green-200">
                  <CardHeader>
                    <CardTitle className="text-lg text-green-900">
                      Resumo da Importação
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-700">Total de registros processados:</span>
                      <span className="font-semibold text-green-700">
                        {result.totalRecords}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">Inseridos com sucesso:</span>
                      <span className="font-semibold text-green-700">
                        {result.successCount}
                      </span>
                    </div>
                    {result.errorCount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-slate-700">Erros encontrados:</span>
                        <span className="font-semibold text-red-700">
                          {result.errorCount}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                {(state === 'uploading' || state === 'processing') ? (
                  <Button disabled className="flex-1">
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={handleProcessSheet}
                      disabled={!selectedSheet || isProcessing}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      Importar Dados
                    </Button>
                    <Button
                      onClick={handleReset}
                      variant="outline"
                      className="flex-1"
                    >
                      Limpar
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info Box */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base">Informações Importantes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-700 space-y-2">
            <p>
              • A importação começa a partir da linha 4 da planilha (linhas 1-3 são ignoradas)
            </p>
            <p>
              • Linhas com Empresa = 0 ou Conta Contábil vazia serão ignoradas
            </p>
            <p>
              • Valores mensais iguais a 0 não serão inseridos no banco de dados
            </p>
            <p>
              • O tipo de meta (RECDESP) é determinado automaticamente: 1 se a conta inicia com 3, -1 caso contrário
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
