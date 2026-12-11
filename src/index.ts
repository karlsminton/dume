import { cos, sin } from "./maths.js";

const FLOOR = 0;
const WALL = 9;

/**
 * CANVAS_WIDTH is extremely important as it's used for the DDA algorithm for raycasting
 * not just for defining the width of the window
 */
const CANVAS_WIDTH = 640;

/**
 * Nobody gives a fuck about CANVAS_HEIGHT
 * 4:3 aspect ratio
 */
const CANVAS_HEIGHT = (CANVAS_WIDTH / 4) * 3;

const canvasDimensions: Vec2 = {
	x: CANVAS_WIDTH,
	y: CANVAS_HEIGHT,
}

const map: number[][] = [
	[9, 9, 9, 9, 9, 9, 9, 9],
	[9, 0, 0, 0, 0, 0, 0, 9],
	[9, 0, 9, 0, 0, 0, 0, 9],
	[9, 0, 0, 0, 0, 0, 0, 9],
	[9, 0, 0, 0, 0, 0, 0, 9],
	[9, 0, 0, 0, 0, 9, 0, 9],
	[9, 0, 0, 0, 0, 0, 0, 9],
	[9, 9, 9, 9, 9, 9, 9, 9],
];

type Vec2 = {
	x: number,
	y: number,
}

let deltaTime = 0;
let context: CanvasRenderingContext2D;

class Player {
	public ROTATION_SPEED: number = 3.14;
	public MOVEMENT_SPEED: number = 3.14;

	public position: Vec2 = {x: 1, y: 1}
	public direction: Vec2 = {x: -1, y: 0}
	public camera: Vec2 = {x: 0, y: 0.66}

	private isMovingForward: boolean = false;
	private isMovingBackward: boolean = false;
	private isMovingLeft: boolean = false;
	private isMovingRight: boolean = false;

	public moveForward(active: boolean): void {
		this.isMovingForward = active;
	}

	public moveBackward(active: boolean): void {
		this.isMovingBackward = active;
	}

	public moveLeft(active: boolean): void {
		this.isMovingLeft = active;
	}

	public moveRight(active: boolean): void {
		this.isMovingRight = active;
	}

	private forward(): void {
		const stepDistance = deltaTime * this.MOVEMENT_SPEED;

		const addX = stepDistance * this.direction.x;
		const newX = this.position.x + addX;

		const addY = stepDistance * this.direction.y;
		const newY = this.position.y + addY;

		if (FLOOR === map[Math.floor(this.position.y)][Math.floor(newX)]) {
			this.position.x = newX;
		}
		if (FLOOR === map[Math.floor(newY)][Math.floor(player.position.x)]) {
			this.position.y = newY;
		}
	}

	private back(): void {
		const stepDistance = deltaTime * this.MOVEMENT_SPEED;

		const subX = stepDistance * this.direction.x;
		const newX = this.position.x - subX;

		const subY = stepDistance * this.direction.y;
		const newY = this.position.y - subY;

		if (FLOOR === map[Math.floor(this.position.y)][Math.floor(newX)]) {
			this.position.x = newX;
		}
		if (FLOOR === map[Math.floor(newY)][Math.floor(player.position.x)]) {
			this.position.y = newY;
		}
	}

	private left(): void {
		const rotationAngle = (this.ROTATION_SPEED * deltaTime);

		const cosine = cos(rotationAngle);
		const sine = sin(rotationAngle);

		const dirx = this.direction.x.valueOf();
		const diry = this.direction.y.valueOf();
		const camx = this.camera.x.valueOf();
		const camy = this.camera.y.valueOf();
		
		this.direction.x = dirx * cosine - diry * sine;
		this.direction.y = dirx * sine + diry * cosine;
		
		this.camera.x = camx * cosine - camy * sine;
		this.camera.y = camx * sine + camy * cosine;
	}

	private right(): void {
		const rotationAngle = -(this.ROTATION_SPEED * deltaTime);

		const cosine = cos(rotationAngle);
		const sine = sin(rotationAngle);

		const dirx = this.direction.x.valueOf();
		const diry = this.direction.y.valueOf();
		const camx = this.camera.x.valueOf();
		const camy = this.camera.y.valueOf();
		
		this.direction.x = dirx * cosine - diry * sine;
		this.direction.y = dirx * sine + diry * cosine;

		this.camera.x = camx * cosine - camy * sine;
		this.camera.y = camx * sine + camy * cosine;
	}

	public tick(): void {
		if (this.isMovingForward) {
			this.forward();
		}

		if (this.isMovingBackward) {
			this.back();
		}

		if (this.isMovingLeft) {
			this.left();
		}

		if (this.isMovingRight) {
			this.right();
		}
	}
}

const player = new Player;
let lastTick = performance.now();

const tick = (timestamp: DOMHighResTimeStamp) => {
	deltaTime = (timestamp - lastTick) / 1000;

	// Update
	player.tick();

	// Render
	context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
	context.fillStyle = '#cdcdff'
	context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

	// DDA
	const mapStartX = Math.floor(player.position.x);
	const mapStartY = Math.floor(player.position.y);
	
	for (let iteration = 0; iteration < CANVAS_WIDTH; iteration++) {
		let mapX = mapStartX;
		let mapY = mapStartY;

		let cameraX = 2 * iteration / CANVAS_WIDTH - 1;
		let rayDirX = player.direction.x + (player.camera.x * cameraX);
		let rayDirY = player.direction.y + (player.camera.y * cameraX);

		const deltaDistX = (0 !== rayDirX) ? Math.abs(1 / rayDirX) : Infinity;
		const deltaDistY = (0 !== rayDirY) ? Math.abs(1 / rayDirY) : Infinity;


		let sideDistX;
		let sideDistY;
		let stepX;
		let stepY;

		if (rayDirX < 0) {
			// left
			stepX = -1;
			sideDistX = (player.position.x - mapX) * deltaDistX;
		} else {
			// right
			stepX = 1;
			sideDistX = (mapX + 1 - player.position.x) * deltaDistX;
		}
		
		if (rayDirY < 0) {
			// up
			stepY = -1;
			sideDistY = (player.position.y - mapY) * deltaDistY;

		} else {
			// down
			stepY = 1;
			sideDistY = (mapY + 1 - player.position.y) * deltaDistY;
		}

		let hit = false;
		let side = 0;

		while (!hit) {
			if (sideDistX < sideDistY) {
				sideDistX += deltaDistX;
				mapX += stepX;
				side = 0;
			}
			else if (sideDistY <= sideDistX) {
				sideDistY += deltaDistY;
				mapY += stepY;
				side = 1;
			}

			if (map[mapY][mapX] > 0) {
				hit = true;
			}
		}

		let wallDistance;
		// side is only 1 or 0
		if (0 === side) {
			wallDistance = sideDistX - deltaDistX;
		} else {
			wallDistance = sideDistY - deltaDistY;
		}

		const lineHeight = Math.floor(CANVAS_HEIGHT / wallDistance);
		const drawStart = Math.max((-lineHeight / 2 + CANVAS_HEIGHT / 2), 0);
		const drawEnd = Math.min((lineHeight / 2 + CANVAS_HEIGHT / 2), (CANVAS_HEIGHT - 1));

		context.fillStyle = '#FF00FF';
		context.fillRect(iteration, drawStart, 1, drawEnd - drawStart);
	}

	lastTick = timestamp;
	requestAnimationFrame(tick);
}

document.onreadystatechange = () => {
	if ('complete' !== document.readyState) {
		return;
	} 
	let canvas = document.getElementById('game') as HTMLCanvasElement;
	canvas.width = CANVAS_WIDTH;
	canvas.height = CANVAS_HEIGHT;
	context = canvas.getContext('2d') as CanvasRenderingContext2D;

	requestAnimationFrame(tick);

	addEventListener('keydown', (event: KeyboardEvent) => {
		if ('w' === event.key) {
			player.moveForward(true);
		}

		if ('a' === event.key) {
			player.moveLeft(true);
		}

		if ('s' === event.key) {
			player.moveBackward(true);
		}

		if ('d' === event.key) {
			player.moveRight(true);
		}
	});

	addEventListener('keyup', (event: KeyboardEvent) => {
		 if ('w' === event.key) {
			player.moveForward(false);
		}

		if ('a' === event.key) {
			player.moveLeft(false);
		}

		if ('s' === event.key) {
			player.moveBackward(false);
		}

		if ('d' === event.key) {
			player.moveRight(false);
		} 
	});
};

