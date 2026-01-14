import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { parseExcelFile, extractSheetData } from "./excelProcessor";
import { insertTcbmetData, checkTableExists } from "./tcbmetService";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Budget import router
  budgetImport: router({
    // Get sheet names from uploaded file
    getSheets: publicProcedure
      .input(z.instanceof(Buffer))
      .mutation(({ input }) => {
        try {
          const sheets = parseExcelFile(input);
          return { success: true, sheets };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Erro ao processar arquivo',
          };
        }
      }),

    // Process and insert data from selected sheet
    processSheet: publicProcedure
      .input(
        z.object({
          fileBuffer: z.instanceof(Buffer),
          sheetName: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // Check if table exists
          const tableExists = await checkTableExists();
          if (!tableExists) {
            return {
              success: false,
              error: 'Tabela TCBMET não encontrada no banco de dados',
            };
          }

          // Extract data from sheet
          const rows = extractSheetData(input.fileBuffer, input.sheetName);

          if (rows.length === 0) {
            return {
              success: false,
              error: 'Nenhum dado válido encontrado na planilha',
            };
          }

          // Insert data
          const result = await insertTcbmetData(rows);

          return {
            success: true,
            result,
          };
        } catch (error) {
          console.error('[Budget Import] Error processing sheet:', error);
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Erro ao processar planilha',
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
