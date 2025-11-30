//handle methods to deal with promise and async function

function doSomething(hasResource) {
  return new Promise((resolve, reject) => {
    setTimeout(() => (hasResource ? resolve("done") : reject("fail")), 5000)
  })
}
//2. async-await
async function working2() {
  console.log("starting...")
  try {
    const workStatus = await doSomething(false)
    console.log(workStatus)
    console.log("ending...")
  } catch (error) {
    console.log(error)
  }
}
working2()

//handle promise - 2 ways (1) .then().catch(), (2) async-await)
//1) .then().catch()
// console.log("starting...")

// doSomething(false)
//   .then((result) => {
//     console.log("working...")
//     console.log(`work status= ${result}`)
//     console.log("ending...")
//   })
//   .catch((error) => {
//     console.log(error)
//   })
 