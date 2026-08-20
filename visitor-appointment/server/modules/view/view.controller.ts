import { Controller, Get, Res, Req } from '@nestjs/common';
import type { Response, Request } from 'express';
import { join } from 'path';
import { createReadStream, existsSync } from 'fs';

@Controller()
export class ViewController {
  @Get('*')
  serveIndex(@Req() req: Request, @Res() res: Response): void {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API endpoint not found' } });
      return;
    }

    const indexPath = join(process.cwd(), 'dist', 'client', 'index.html');
    const devIndexPath = join(process.cwd(), 'client', 'index.html');

    let targetPath = indexPath;
    if (!existsSync(targetPath)) {
      targetPath = devIndexPath;
    }

    if (!existsSync(targetPath)) {
      res.status(404).send('index.html not found');
      return;
    }

    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 'no-cache');
    const stream = createReadStream(targetPath);
    stream.pipe(res);
  }
}
