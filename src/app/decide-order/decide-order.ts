import { Component, computed, signal } from '@angular/core';

interface SeatingRule {
  [key: string]: string
}

interface FromTo {
  fromSeat: string;
  toSeat: string;
}

type SeatingMap = Map<string, FromTo>

@Component({
  selector: 'app-decide-order',
  templateUrl: './decide-order.html',
  styleUrl: './decide-order.css',
  standalone: false,
  //changeDetection: ChangeDetectionStrategy.OnPush,
})


export class DecideOrder {
  seats = signal<{ id: string }[]>(this.createInitialSeats());

  //配列の各要素を順番に処理し、単一の結果（この場合はオブジェクト）にまとめる
  //acc（アキュムレータ）は、これまでの処理結果を蓄積するオブジェクト
  //seatは、現在処理している配列の要素（例：{ id: 'S1' }）
  //{  "S1": "",  "S2": "",  "S3": "", ... }が生成。
  currentSeating: { [key: string]: string } = this.seats().reduce((acc, seat) => {
    acc[seat.id] = '';
    return acc;
  }, {} as { [key: string]: string });

  newSeating: { [key: string]: string } = this.seats().reduce((acc, seat) => {
    acc[seat.id] = '';
    return acc;
  }, {} as { [key: string]: string });

  moveOrder = signal<any[][]>([]);

  gridColumnsStyle = computed(() => this.calculateGridColumns(this.seats().length));


  private createInitialSeats(count: number = 16) {
    const initialSeats = [];
    for (let i = 1; i <= count; i++) {
      initialSeats.push({ id: `S${i}` });
    }
    return initialSeats
  }

  updateSeatCount(newCount: number) {
    if (newCount < 1) return;
    const newSeats = this.createInitialSeats(newCount);
    this.seats.set(newSeats);
    this.currentSeating = newSeats.reduce((acc, seat) => { acc[seat.id] = ''; return acc; }, {} as { [key: string]: string });
    this.newSeating = newSeats.reduce((acc, seat) => { acc[seat.id] = ''; return acc; }, {} as { [key: string]: string });
    this.moveOrder.set([]);
  }

  private calculateGridColumns(numSeats: number): string {
    const columns = Math.ceil(Math.sqrt(numSeats));
    return `repeat(${columns},1fr)`;
  }

  calculateAndShowOrder() {
    const allMovers = this.createAllMoversMap();
    if (allMovers.size === 0) {
      this.moveOrder.set([]);
      return;
    }
    const chains: any[][] = this.calculateMoveOrder(allMovers);
    this.moveOrder.set(chains);
  }



  // currentSeating: SeatingRule =
  //   { 'A1': '田中', 'A2': '遠藤', 'A3': '松本', 'A4': '浜田', 'A5': '山崎' }
  //   ;
  // newSeating: SeatingRule =
  //   { 'A6': '遠藤', 'A2': '浜田', 'A5': '松本', 'A4': '田中', 'A3': '山崎' }
  //   ;
  //movers: string[] = []


  // currentSeats: string[] = Object.keys(this.currentSeating);
  // newSeats: string[] = Object.keys(this.newSeating);
  // //最終的な移動順序を保持。複数連鎖が入る
  // //moveOrder: any[][] = []

  // constructor(private cdr: ChangeDetectorRef) { }


  //移動が必要な社員とその移動情報を抽出
  createAllMoversMap(): SeatingMap {
    const allMovers: SeatingMap = new Map();
    //const moversList: string[] = [];

    //for...inループでオブジェクトのキーを反復処理
    for (const fromSeatId in this.currentSeating) {
      const currentShain = this.currentSeating[fromSeatId];
      const newShain = this.newSeating[fromSeatId];

      if (currentShain !== newShain) {
        //moversList.push(this.currentSeating[seatId])
        const toSeatId = Object.keys(this.newSeating).find(key => this.newSeating[key] === currentShain);

        if (toSeatId)
          allMovers.set(currentShain, {
            fromSeat: fromSeatId,
            toSeat: toSeatId,
          }
          );
      }
    }
    return allMovers;
    //this.movers = moversList;
  };

  calculateMoveOrder(allMovers: SeatingMap): any[][] {

    //moveOrderに最終代入する配列
    const chains: any[][] = [];
    const unprocessedMovers = new Set<string>(allMovers.keys());

    const allMoversValue = Array.from(allMovers.values());
    const allMoverKeys = Array.from(allMovers.keys())

    //const allToSeats = new Set<string>(Array.from(allMovers.values()).map(mover => mover.toSeat));

    const seatConnections = new Map<string, string>();
    for (const [shain, moveInfo] of allMovers) {
      seatConnections.set(moveInfo.fromSeat, shain);
      seatConnections.set(shain, moveInfo.toSeat);
    }

    while (unprocessedMovers.size > 0) {
      const selectedShain = unprocessedMovers.values().next().value!;
      const queue: string[] = [selectedShain];

      //1連鎖の中で、処理済みの社員をここについか
      const processedInChain = new Set<string>();

      while (queue.length > 0) {
        const shain = queue.shift()!;
        if (processedInChain.has(shain)) continue; //処理済みの場合は以下をスキップし、次のqueueの社員へ
        processedInChain.add(shain);
        unprocessedMovers.delete(shain);

        const moveInfo = allMovers.get(shain);

        if (moveInfo) {
          const nextShain = seatConnections.get(moveInfo.toSeat);
          if (nextShain && !processedInChain.has(nextShain)) {
            queue.push(nextShain);
          }
          const previousShain = seatConnections.get(moveInfo.fromSeat);
          if (previousShain && !processedInChain.has(previousShain)) {
            queue.push(previousShain);
          }
        }
      }

      //1連鎖の中での処理済みの社員を配列にし.map()でオブジェクト化
      const chainDetails = Array.from(processedInChain).map(shain => {
        const moveInfo = allMovers.get(shain)!;
        return {
          shain: shain,
          from: moveInfo.fromSeat,
          to: moveInfo.toSeat,
        };
      });

      const sortedChain = this.sortChain(chainDetails);
      //pushで連鎖全体が一つの配列として追加
      chains.push(sortedChain);
    }
    return chains;
  }

  private sortChain(chain: any[]): any[] {
    const fromToMap = new Map<string, string>();
    const toFromMap = new Map<string, string>();
    const startShain = chain.find(m => {
      return !chain.some(other => other.from === m.to);
    });

    if (!startShain) {
      return chain;
    }

    const sorted = [];
    let currentMove = startShain;
    while (currentMove) {
      sorted.push(currentMove);
      currentMove = chain.find(m => m.to === currentMove.from);
    }

    return sorted;
  }
}

/*
_____________________________________________________________________________________________________________________
    //allMoversマップに存在し、かつ、fromSeatが他の誰のtoSeatにもなっていない生徒」を初めて見つけたときに処理を終了し、その生徒の名前を返
    let startShain = Array.from(unprocessedMovers.values()).find(shain => {
      const moverInfo = allMovers.get(shain);
      return moverInfo && !allMoversValue.some(m => m.fromSeat === moverInfo.toSeat)
    });

    const currentStartShain = startShain || unprocessedMovers.values().next().value;

    
    let currentShain: string | undefined = currentStartShain;


    while (currentShain && unprocessedMovers.has(currentShain)) {
      unprocessedMovers.delete(currentShain);
      const moveInfo = allMovers.get(currentShain)!;

      currentChain.push({
        shain: currentShain,
        from: moveInfo.fromSeat,
        to: moveInfo.toSeat
      });

      // Mapのキーから配列を作成
      currentShain = allMoverKeys.find(shain => allMovers.get(shain)?.fromSeat === moveInfo.toSeat);
    }

    if (currentChain.length > 0) {
      chains.push(currentChain);
    }

  }

  // 各連鎖を逆順にする
  for (let i = 0; i < chains.length; i++) {
    chains[i] = chains[i].reverse();
  }
  this.moveOrder = chains;
  return chains;
}
}
*/
