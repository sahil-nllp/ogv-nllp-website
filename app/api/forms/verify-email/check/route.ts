import { redeemCode } from '../../../../lib/server/forms';
import { handle } from '../../handle';

// The code matches: return a proof the form sends along with the submission
export const POST = handle(async (body) => redeemCode(body.token, body.code));
